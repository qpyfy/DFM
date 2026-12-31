/**
 * SMT DFM ERP Modular Plugin Platform — Core Runtime (v1.1.0)
 * Architecture:
 * - Decoupled Core Platform vs Independent Marketplace Feature Plugins
 * - Plugin Marketplace hosted on GitHub Wiki (https://github.com/qpyfy/DFM/wiki)
 *   with automatic fallback to repo registry.json & jsDelivr mirror
 * - Users freely install / uninstall / enable / disable / independently update each plugin
 * - Core updates NEVER overwrite or force-install feature plugins; plugin updates NEVER touch core
 */
(function (global) {
  "use strict";

  const CORE_VERSION = "2.2.7";
  const SDK_VERSION = "1.0.0";
  const MAX_PINNED_SLOTS = 4;

  // Hand-crafted inline SVG icon library (zero Emoji policy!)
  const ICONS = {
    sun: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`,
    moon: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
    store: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"></path><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"></path><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"></path></svg>`,
    cube: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
    sliders: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>`,
    update: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"></path><polyline points="5 12 12 5 19 12"></polyline></svg>`,
    book: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
    close: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    ext: `<svg class="dfmp-ico dfmp-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"></path><polyline points="9 7 17 7 17 15"></polyline></svg>`,
    pin: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    pinFill: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    check: `<svg class="dfmp-ico dfmp-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    dotOn: `<svg class="dfmp-ico dfmp-ico-xs" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.5" fill="currentColor"></circle></svg>`,
    dotOff: `<svg class="dfmp-ico dfmp-ico-xs" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="1.8"></circle></svg>`,
    arrowLeft: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`,
    arrowRight: `<svg class="dfmp-ico dfmp-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`,
    layers: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,
    guide: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>`,
    code: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    defaultPlugin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
    search: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    moreH: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.4"></circle><circle cx="5" cy="12" r="1.4"></circle><circle cx="19" cy="12" r="1.4"></circle></svg>`,
    refresh: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>`,
    resetPos: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="15" y1="3" x2="15" y2="21"></line></svg>`,
    toastOk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"></circle><polyline points="8.5 12.5 11 15 16 9.5"></polyline></svg>`,
    toastWarn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"></circle><line x1="12" y1="7.5" x2="12" y2="13"></line><circle cx="12" cy="16.5" r="0.8" fill="currentColor"></circle></svg>`,
    toastInfo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"></circle><line x1="12" y1="11" x2="12" y2="16.5"></line><circle cx="12" cy="7.5" r="0.8" fill="currentColor"></circle></svg>`
  };

  // Built-in 3D Trophy Pedestal Material Presets (minimalist architectural white + black shadow by default!)
  const PEDESTAL_PRESETS = {
    "gallery-white": {
      topColor: "linear-gradient(180deg, #ffffff 0%, #f3f4f6 100%)",
      frontColor: "linear-gradient(180deg, #ffffff 0%, #f5f6f7 100%)",
      sideColor: "#e5e7eb",
      borderColor: "rgba(0, 0, 0, 0.12)",
      accentColor: "#111827",
      glowColor: "rgba(0, 0, 0, 0.08)",
      textColor: "#111827"
    },
    "gallery-dark": {
      topColor: "linear-gradient(180deg, #272c36 0%, #1c2028 100%)",
      frontColor: "linear-gradient(180deg, #20252f 0%, #161a22 100%)",
      sideColor: "#0e1116",
      borderColor: "rgba(255, 255, 255, 0.14)",
      accentColor: "#f8fafc",
      glowColor: "rgba(0, 0, 0, 0.45)",
      textColor: "#f8fafc"
    },
    alabaster: {
      topColor: "linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)",
      frontColor: "linear-gradient(180deg, #f8fafc 0%, #e5e7eb 100%)",
      sideColor: "#d1d5db",
      borderColor: "rgba(0, 0, 0, 0.12)",
      accentColor: "#1f2937",
      glowColor: "rgba(0, 0, 0, 0.08)",
      textColor: "#111827"
    },
    stone: {
      topColor: "linear-gradient(180deg, #f5f5f4 0%, #e7e5e4 100%)",
      frontColor: "linear-gradient(180deg, #e7e5e4 0%, #d6d3d1 100%)",
      sideColor: "#a8a29e",
      borderColor: "rgba(0, 0, 0, 0.14)",
      accentColor: "#1c1917",
      glowColor: "rgba(0, 0, 0, 0.10)",
      textColor: "#1c1917"
    },
    obsidian: {
      topColor: "linear-gradient(180deg, #262626 0%, #171717 100%)",
      frontColor: "linear-gradient(180deg, #171717 0%, #0a0a0a 100%)",
      sideColor: "#000000",
      borderColor: "rgba(255, 255, 255, 0.16)",
      accentColor: "#ffffff",
      glowColor: "rgba(0, 0, 0, 0.42)",
      textColor: "#fafafa"
    },
    titanium: {
      topColor: "linear-gradient(180deg, #e5e7eb 0%, #cbd5e1 100%)",
      frontColor: "linear-gradient(180deg, #9ca3af 0%, #6b7280 100%)",
      sideColor: "#4b5563",
      borderColor: "rgba(0, 0, 0, 0.18)",
      accentColor: "#111827",
      glowColor: "rgba(0, 0, 0, 0.14)",
      textColor: "#ffffff"
    }
  };

  function safeCssVal(v, fallback) {
    if (typeof v !== "string") return fallback;
    const s = v.trim();
    if (!s || /[;{}<>]|url\s*\(|expression\s*\(/i.test(s)) return fallback;
    return s;
  }

  function resolvePedestalConfig(rawCfg, theme) {
    const cfg = (rawCfg && typeof rawCfg === "object") ? rawCfg : {};
    const defaultPreset = theme === "dark" ? "gallery-dark" : "gallery-white";
    // Auto-adapt gallery-white <-> gallery-dark when switching glass themes unless custom preset chosen
    let presetName = defaultPreset;
    if (typeof cfg.preset === "string" && PEDESTAL_PRESETS[cfg.preset]) {
      if (cfg.preset === "gallery-white" && theme === "dark") presetName = "gallery-dark";
      else presetName = cfg.preset;
    }
    const base = PEDESTAL_PRESETS[presetName];
    const depth = Math.max(30, Math.min(76, Number(cfg.depth) || 48));
    const thickness = Math.max(28, Math.min(56, Number(cfg.thickness) || 38));
    const validPatterns = ["none", "grid", "stripes", "circuit", "bevel"];
    const pattern = validPatterns.includes(cfg.pattern) ? cfg.pattern : "bevel";
    return {
      preset: typeof cfg.preset === "string" ? cfg.preset : presetName,
      topColor: safeCssVal(cfg.topColor, base.topColor),
      frontColor: safeCssVal(cfg.frontColor, base.frontColor),
      sideColor: safeCssVal(cfg.sideColor, base.sideColor),
      borderColor: safeCssVal(cfg.borderColor, base.borderColor),
      accentColor: safeCssVal(cfg.accentColor, base.accentColor),
      glowColor: safeCssVal(cfg.glowColor, base.glowColor),
      textColor: safeCssVal(cfg.textColor, base.textColor),
      depth,
      thickness,
      plaqueText: typeof cfg.plaqueText === "string" ? cfg.plaqueText.trim().slice(0, 22) : "",
      pattern,
      renderPedestal: typeof cfg.renderPedestal === "function" ? cfg.renderPedestal : null
    };
  }

  function sanitizeSvgMarkup(rawSvg) {
    if (typeof rawSvg !== "string") return ICONS.defaultPlugin;
    const s = rawSvg.trim();
    if (!/^<svg[\s>]/i.test(s) || /<script|on\w+\s*=|javascript:/i.test(s)) {
      return ICONS.defaultPlugin;
    }
    return s;
  }

  function isPluginAssembly(mode, proc) {
    const m = String(mode || "").trim();
    const p = String(proc || "").trim().toUpperCase();
    if (["thtWeld", "manualWeld", "waveWeld", "plug", "tht", "dip", "manual"].includes(m)) return true;
    if (["THT", "DIP", "PLUG", "MANUAL"].includes(p)) return true;
    if (["smtWeld", "furnaceWeld", "smt"].includes(m) || p === "SMT") return false;
    return /插装|插件|波峰焊|手焊|THT|DIP/i.test(`${m} ${p}`);
  }
  const DEFAULT_CORE_UPDATE_BASE = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const DEFAULT_WIKI_PAGE_URL = "https://github.com/qpyfy/DFM/wiki";
  const DEFAULT_REGISTRY_SOURCES = [
    "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md",
    "https://raw.githubusercontent.com/qpyfy/DFM/main/src/marketplace/registry.json",
    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/marketplace/registry.json",
    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/marketplace/registry.json"
  ];
  const STORAGE_PREFIX = "dfmp_v1_";
  const MM_TO_MIL = 1 / 0.0254;

  if (global.DFMPlatform && global.DFMPlatform.__initialized) {
    if (typeof global.DFMPlatform.__onReentry === "function") {
      global.DFMPlatform.__onReentry();
    }
    return;
  }

  function normalizeUpdateBaseUrl(raw) {
    let s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    const ghMatch = s.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/tree\/([^/]+)(?:\/(.*))?)?$/i);
    if (ghMatch) {
      const sub = (ghMatch[4] || "src").replace(/^\/+|\/+$/g, "");
      return `https://raw.githubusercontent.com/${ghMatch[1]}/${ghMatch[2]}/${ghMatch[3] || "main"}/${sub}`;
    }
    const giteaMatch = s.match(/^(https?:\/\/[^/]+)\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/src\/branch\/([^/]+)(?:\/(.*))?)?$/i);
    if (giteaMatch && !/github\.com|githubusercontent\.com|jsdelivr\.net/i.test(giteaMatch[1]) && !/\/raw\//i.test(s)) {
      const sub = (giteaMatch[5] || "src").replace(/^\/+|\/+$/g, "");
      return `${giteaMatch[1]}/${giteaMatch[2]}/${giteaMatch[3]}/raw/branch/${giteaMatch[4] || "main"}/${sub}`;
    }
    return s;
  }

  function normalizeRegistryUrl(raw) {
    let s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    // Convert https://github.com/owner/repo/wiki(/Page) -> raw wiki Registry.md
    const wikiMatch = s.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/wiki(?:\/([^/?#]+))?$/i);
    if (wikiMatch) {
      const page = wikiMatch[3] || "Registry";
      return `https://raw.githubusercontent.com/wiki/${wikiMatch[1]}/${wikiMatch[2]}/${page.endsWith(".md") ? page : page + ".md"}`;
    }
    // Convert Gitea repo URL -> raw registry.json
    const giteaRepo = s.match(/^(https?:\/\/[^/]+)\/([^/]+)\/([^/]+?)(?:\.git)?$/i);
    if (giteaRepo && !/github\.com|githubusercontent\.com|jsdelivr\.net/i.test(giteaRepo[1])) {
      return `${giteaRepo[1]}/${giteaRepo[2]}/${giteaRepo[3]}/raw/branch/main/src/marketplace/registry.json`;
    }
    return s;
  }

  function parseRegistryPayload(text) {
    const raw = String(text || "").trim();
    if (!raw) throw new Error("市场清单为空");
    // Support Wiki Markdown with embedded <!-- DFMP_REGISTRY_START --> ... <!-- DFMP_REGISTRY_END -->
    const markerMatch = raw.match(/<!--\s*DFMP_REGISTRY_START\s*-->([\s\S]*?)<!--\s*DFMP_REGISTRY_END\s*-->/);
    if (markerMatch) {
      let inner = markerMatch[1].trim();
      const fence = inner.match(/```(?:json)?\s*([\s\S]*?)```/i);
      if (fence) inner = fence[1].trim();
      return JSON.parse(inner);
    }
    // Support pure JSON file
    return JSON.parse(raw);
  }

  function compareSemver(a, b) {
    const pa = String(a || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length, 3);
    for (let i = 0; i < len; i++) {
      const va = pa[i] || 0;
      const vb = pb[i] || 0;
      if (va > vb) return 1;
      if (va < vb) return -1;
    }
    return 0;
  }

  /* =========================================================================
   * 1. Storage & Host Bridge Abstraction (Tampermonkey / Chrome Ext / Local)
   * ========================================================================= */
  function createFallbackHost() {
    return {
      mode: "standalone-page",
      modeLabel: "本地页模式",
      defaultCoreBaseUrl: DEFAULT_CORE_UPDATE_BASE,
      defaultRegistryUrl: DEFAULT_REGISTRY_SOURCES[0],
      storageGet(key, fallback) {
        try {
          const raw = localStorage.getItem(STORAGE_PREFIX + key);
          return raw === null ? fallback : JSON.parse(raw);
        } catch {
          return fallback;
        }
      },
      storageSet(key, val) {
        try {
          localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
        } catch {}
      },
      async fetchText(url) {
        const sep = url.includes("?") ? "&" : "?";
        const resp = await fetch(`${url}${sep}_ts=${Date.now()}`, { cache: "no-store" });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return await resp.text();
      },
      execPluginCode(code, label) {
        const fn = new Function("window", `${code}\n//# sourceURL=dfmp://${label}`);
        fn(global);
        return true;
      },
      getInstalledPlugins() {
        return this.storageGet("installed_plugins_v2", {});
      },
      saveInstalledPlugin(rec) {
        const map = this.getInstalledPlugins();
        map[rec.id] = rec;
        this.storageSet("installed_plugins_v2", map);
      },
      removeInstalledPlugin(id) {
        const map = this.getInstalledPlugins();
        delete map[id];
        this.storageSet("installed_plugins_v2", map);
      },
      async clearCache() {
        this.storageSet("installed_plugins_v2", {});
        return { ok: true };
      }
    };
  }

  let _fallbackHost = null;
  function getHost() {
    if (global.__DFM_PLATFORM_HOST__) return global.__DFM_PLATFORM_HOST__;
    if (!_fallbackHost) _fallbackHost = createFallbackHost();
    return _fallbackHost;
  }

  function storageGet(key, fallback) {
    try {
      const h = getHost();
      const v = h.storageGet ? h.storageGet(key, fallback) : fallback;
      return v === undefined ? fallback : v;
    } catch {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      const h = getHost();
      if (h.storageSet) h.storageSet(key, value);
    } catch {}
  }

  /* =========================================================================
   * 2. Lightweight Internal Event Bus
   * ========================================================================= */
  class MiniEmitter {
    constructor() {
      this._map = new Map();
    }
    on(evt, fn) {
      if (!this._map.has(evt)) this._map.set(evt, new Set());
      this._map.get(evt).add(fn);
      return () => this.off(evt, fn);
    }
    off(evt, fn) {
      const s = this._map.get(evt);
      if (s) s.delete(fn);
    }
    emit(evt, payload) {
      const s = this._map.get(evt);
      if (!s) return;
      for (const fn of Array.from(s)) {
        try { fn(payload); } catch (err) { console.error("[DFMP] listener error:", evt, err); }
      }
    }
  }

  /* =========================================================================
   * 3. ERP Engine Bridge (Non-Invasive Hook onto window._MSG_BUS_ & Canvas)
   * ========================================================================= */
  class ERPBridge {
    constructor(emitter) {
      this.emitter = emitter;
      this.bus = null;
      this.canvasEl = null;
      this.cameraId = null;
      this.isTopView = true;
      this.is2DHint = null;
      this.lastCameraScale = 0.15;
      this.lastCursorMm = null;
      this.engineReady = false;
      this._busSubscribed = false;
      this._pendingSubs = [];
      this._canvasObserver = null;
      this._pollTimer = 0;

      this.captured = {
        webText: null,
        blobText: null,
        orderCode: ""
      };

      this._extractOrderFromUrl();
      this._installBusTrap();
      this._watchCanvas();
      this._watchErpModeDom();
    }

    _extractOrderFromUrl() {
      try {
        const sp = new URLSearchParams(location.search);
        this.captured.orderCode = sp.get("smtOrderCode") || sp.get("order") || "";
      } catch {}
    }

    _installBusTrap() {
      if (global._MSG_BUS_ && typeof global._MSG_BUS_.rpcCall === "function") {
        this._attachBus(global._MSG_BUS_);
        return;
      }
      let internalBus = global._MSG_BUS_;
      try {
        const desc = Object.getOwnPropertyDescriptor(global, "_MSG_BUS_");
        if (!desc || desc.configurable) {
          const self = this;
          Object.defineProperty(global, "_MSG_BUS_", {
            configurable: true,
            enumerable: true,
            get() { return internalBus; },
            set(val) {
              internalBus = val;
              if (val && typeof val.rpcCall === "function") {
                setTimeout(() => self._attachBus(val), 0);
              }
            }
          });
        }
      } catch {}

      this._pollTimer = setInterval(() => {
        if (global._MSG_BUS_ && typeof global._MSG_BUS_.rpcCall === "function") {
          this._attachBus(global._MSG_BUS_);
        }
        if (!this.canvasEl || !document.contains(this.canvasEl)) {
          this._findCanvas();
        }
        if (this.bus && this.canvasEl && document.contains(this.canvasEl)) {
          this._checkReady();
        }
      }, 400);
    }

    _attachBus(bus) {
      if (!bus || this.bus === bus) return;
      this.bus = bus;

      if (!bus.__dfmpWrapped && typeof bus.rpcCall === "function") {
        const origRpc = bus.rpcCall.bind(bus);
        const self = this;
        bus.rpcCall = function dfmpWrappedRpcCall(...args) {
          const topic = args[0];
          const payload = args[1];
          try {
            if (topic === "/engine/camera/add" && Array.isArray(payload) && payload[0]) {
              self.cameraId = String(payload[0]);
            } else if (topic === "/engine/camera/changeChecked" && typeof payload === "string") {
              self.cameraId = payload;
            } else if (topic === "/engine/camera/set2DType" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              if (typeof payload[1] === "boolean") self.isTopView = payload[1];
              self.is2DHint = true;
              self.emitter.emit("camera:mode", { is2D: true, isTopView: self.isTopView });
            } else if (topic === "/engine/camera/set3DType" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              self.is2DHint = false;
              self.emitter.emit("camera:mode", { is2D: false, isTopView: self.isTopView });
            } else if (topic === "/engine/camera/setDirect" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              if (typeof payload[1] === "boolean") self.isTopView = payload[1];
              self.emitter.emit("camera:side", { isTopView: self.isTopView });
            } else if (topic === "/engine/loadData") {
              const rawWeb = Array.isArray(payload) ? payload[0] : (typeof payload === "string" ? payload : null);
              if (typeof rawWeb === "string" && rawWeb.length > 0) {
                self.captured.webText = rawWeb;
                self.emitter.emit("data:web", { length: rawWeb.length });
              }
            } else if (topic === "/engine/layer/loadBlob" && typeof payload === "string") {
              self.captured.blobText = payload;
            }
          } catch {}
          return origRpc(...args);
        };
        bus.__dfmpWrapped = true;
      }

      if (!this._busSubscribed && typeof bus.subscribe === "function") {
        this._busSubscribed = true;

        bus.subscribe("/engine/mouse/moved", (ev) => {
          if (!ev || !Number.isFinite(ev.pcbX) || !Number.isFinite(ev.pcbY)) return;
          this.lastCursorMm = {
            x: ev.pcbX * 0.0254,
            y: ev.pcbY * 0.0254,
            mouseX: ev.mouseX,
            mouseY: ev.mouseY
          };
          this.emitter.emit("engine:mouseMoved", this.lastCursorMm);
        });

        bus.subscribe("/engine/camera/update", (ev) => {
          if (ev) {
            if (ev.id && !this.cameraId) this.cameraId = String(ev.id);
            if (Number.isFinite(ev.scale) && ev.scale > 0) this.lastCameraScale = ev.scale;
          }
          this.emitter.emit("engine:cameraUpdate", ev || {});
        });

        bus.subscribe("/engine/camera/changeDirect", (isFront) => {
          if (typeof isFront === "boolean") {
            this.isTopView = isFront;
            this.emitter.emit("camera:side", { isTopView: isFront });
          }
        });

        for (const item of this._pendingSubs) {
          try { bus.subscribe(item.topic, item.fn); } catch {}
        }
        this._pendingSubs = [];
      }

      this._findCanvas();
      this._checkReady();
    }

    _watchCanvas() {
      const tryAttach = () => {
        if (this._findCanvas()) this._checkReady();
      };
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", tryAttach, { once: true });
      } else {
        tryAttach();
      }

      const startObserver = () => {
        if (!document.body || this._canvasObserver) return;
        this._canvasObserver = new MutationObserver(() => {
          if (!this.canvasEl || !document.contains(this.canvasEl)) {
            if (this._findCanvas()) {
              this._checkReady();
              this.emitter.emit("engine:canvasChanged", this.canvasEl);
            }
          }
        });
        this._canvasObserver.observe(document.body, { childList: true, subtree: true });
      };

      if (document.body) startObserver();
      else document.addEventListener("DOMContentLoaded", startObserver, { once: true });
    }

    _findCanvas() {
      const byId = document.getElementById("smt-engine-canvas");
      if (byId && byId.tagName === "CANVAS") {
        const changed = this.canvasEl !== byId;
        this.canvasEl = byId;
        if (changed) this.emitter.emit("engine:canvasChanged", byId);
        return true;
      }
      const canvases = Array.from(document.querySelectorAll("canvas"));
      let best = null;
      let bestArea = 0;
      for (const c of canvases) {
        const r = c.getBoundingClientRect();
        const area = r.width * r.height;
        if (area > bestArea && r.width > 200 && r.height > 150) {
          bestArea = area;
          best = c;
        }
      }
      if (best) {
        const changed = this.canvasEl !== best;
        this.canvasEl = best;
        if (changed) this.emitter.emit("engine:canvasChanged", best);
        return true;
      }
      return false;
    }

    _checkReady() {
      const ready = Boolean(this.bus && this.canvasEl && document.contains(this.canvasEl));
      if (ready && !this.engineReady) {
        this.engineReady = true;
        this.emitter.emit("engine:ready", { bridge: this });
      }
    }

    getCanvas() {
      if (!this.canvasEl || !document.contains(this.canvasEl)) {
        this._findCanvas();
      }
      return this.canvasEl;
    }

    async rpc(topic, payload, timeoutMs = 2500) {
      if (!this.bus) throw new Error("3D 引擎消息总线尚未就绪");
      let timer = 0;
      const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`RPC timeout (${timeoutMs}ms): ${topic}`)), timeoutMs);
      });
      try {
        const res = await Promise.race([
          Promise.resolve(this.bus.rpcCall(topic, payload)),
          timeoutPromise
        ]);
        return res && typeof res === "object" && "message" in res ? res.message : res;
      } finally {
        clearTimeout(timer);
      }
    }

    subscribe(topic, fn) {
      if (this.bus && typeof this.bus.subscribe === "function") {
        this.bus.subscribe(topic, fn);
      } else {
        this._pendingSubs.push({ topic, fn });
      }
    }

    isErpDomIn3D() {
      try {
        // JLC ERP smt-dfm-view.js applies `canvas-mode-3D` / `canvas-mode-2D` on canvas container
        if (document.querySelector('[class*="canvas-mode-3D"]')) return true;
        if (document.querySelector('[class*="canvas-mode-2D"], [class*="canvas-mode-gerber"], [class*="canvas-mode-simple"]')) {
          return false;
        }
        const root = document.getElementById("dfm-platform-root");
        const btn3d = document.querySelector('[class*="mode-3d"]');
        if (btn3d && (!root || !root.contains(btn3d))) {
          const cls = String(btn3d.className || "") + " " + String(btn3d.parentElement?.className || "");
          if (/active|selected|checked/i.test(cls)) return true;
        }
      } catch {}
      return false;
    }

    _watchErpModeDom() {
      const matchModeBtn = (target, pattern) => {
        if (!target || typeof target.closest !== "function") return false;
        const root = document.getElementById("dfm-platform-root");
        if (root && root.contains(target)) return false;
        return Boolean(target.closest(pattern));
      };
      const onDocClick = (e) => {
        if (matchModeBtn(e.target, '[class*="mode-3d"], [title^="3D("], [title^="3D ("]')) {
          if (this.is2DHint !== false) {
            this.is2DHint = false;
            this.emitter.emit("camera:mode", { is2D: false, isTopView: this.isTopView, source: "dom" });
          }
        } else if (matchModeBtn(e.target, '[class*="mode-2d"], [class*="mode-simple"], [class*="mode-gerber"], [title^="2D("], [title^="2D ("]')) {
          if (this.is2DHint !== true) {
            this.is2DHint = true;
            this.emitter.emit("camera:mode", { is2D: true, isTopView: this.isTopView, source: "dom" });
          }
        }
      };
      const onDocKey = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) return;
        // ERP native mode hotkeys: 3 -> 3D, 2/4/5 -> 2D/Simple/Gerber
        if (e.key === "3") {
          setTimeout(() => {
            if (this.isErpDomIn3D() && this.is2DHint !== false) {
              this.is2DHint = false;
              this.emitter.emit("camera:mode", { is2D: false, isTopView: this.isTopView, source: "key" });
            }
          }, 30);
        } else if (e.key === "2" || e.key === "4" || e.key === "5") {
          setTimeout(() => {
            if (!this.isErpDomIn3D() && this.is2DHint !== true) {
              this.is2DHint = true;
              this.emitter.emit("camera:mode", { is2D: true, isTopView: this.isTopView, source: "key" });
            }
          }, 50);
        }
      };
      document.addEventListener("click", onDocClick, true);
      window.addEventListener("keydown", onDocKey, true);
    }

    async resolveCameraId() {
      if (this.cameraId) return this.cameraId;
      // Never spam /engine/camera/getBBox in 3D mode (smt-gl-engine throws uncaught !camera.is2D())
      if (this.is2DHint === false || this.isErpDomIn3D()) {
        this.cameraId = /render_preview/i.test(location.href) ? "main_cam" : "default";
        return this.cameraId;
      }
      const candidates = /render_preview/i.test(location.href)
        ? ["main_cam", "default"]
        : ["default", "main_cam"];
      for (const id of candidates) {
        try {
          const bb = await this.rpc("/engine/camera/getBBox", id, 240);
          if (bb && Number.isFinite(bb.minX)) {
            this.cameraId = id;
            this.is2DHint = true;
            return id;
          }
        } catch (err) {
          const msg = String(err && err.message ? err.message : err);
          if (msg.includes("is2D")) {
            this.cameraId = id;
            this.is2DHint = false;
            return id;
          }
        }
      }
      this.cameraId = "default";
      return this.cameraId;
    }

    async get2DCameraBBox(opts) {
      const forceProbe = Boolean(opts && opts.forceProbe);
      // Zero-RPC fast-path when in 3D view: prevents 60fps uncaught !camera.is2D() storms in ERP engine!
      if (!forceProbe && (this.is2DHint === false || this.isErpDomIn3D())) {
        this.is2DHint = false;
        return null;
      }
      const camId = await this.resolveCameraId();
      if (!forceProbe && (this.is2DHint === false || this.isErpDomIn3D())) {
        return null;
      }
      try {
        const bb = await this.rpc("/engine/camera/getBBox", camId, 280);
        if (bb && Number.isFinite(bb.minX) && bb.maxX !== bb.minX && bb.maxY !== bb.minY) {
          this.is2DHint = true;
          return bb;
        }
        return null;
      } catch {
        this.is2DHint = false;
        return null;
      }
    }

    _findNativeErp2DButton() {
      // Match JLC ERP smt-dfm-view.js native 2D switcher button (className: "mode-2d", title: "2D ( 2 )" or "2D(2)")
      const root = document.getElementById("dfm-platform-root");
      const selectors = [
        '[class*="mode-2d"]',
        '[title="2D ( 2 )"]',
        '[title^="2D("]',
        '[title^="2D ("]',
        '#btn-mode-2d'
      ];
      for (const sel of selectors) {
        const els = document.querySelectorAll(sel);
        for (const el of els) {
          if (root && root.contains(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) return el;
        }
      }
      return null;
    }

    async ensure2DMode() {
      if (this.is2DHint !== false && !this.isErpDomIn3D()) {
        const existing = await this.get2DCameraBBox({ forceProbe: true });
        if (existing) return { switched: false, bbox: existing };
      }

      // 1. Always prefer clicking ERP's native 2D button so ERP's React cameraType & 2D/3D tabs stay 100% in sync!
      const native2DBtn = this._findNativeErp2DButton();
      if (native2DBtn) {
        try {
          native2DBtn.click();
          for (let attempt = 0; attempt < 6; attempt++) {
            await new Promise((r) => setTimeout(r, 80));
            const syncedBb = await this.get2DCameraBBox({ forceProbe: true });
            if (syncedBb) return { switched: true, bbox: syncedBb };
          }
        } catch {}
      }

      // 2. Fallback: switch directly via engine RPC only if native ERP button wasn't available
      const camId = await this.resolveCameraId();
      await this.rpc("/engine/camera/set2DType", [camId, this.isTopView], 1000).catch(() => {});
      await this.rpc("/engine/camera/setNeedRender", [camId, true], 800).catch(() => {});
      await new Promise((r) => setTimeout(r, 90));
      let bb = await this.get2DCameraBBox({ forceProbe: true });

      if (!bb) {
        for (const altId of ["default", "main_cam", "main"]) {
          if (altId === camId) continue;
          await this.rpc("/engine/camera/set2DType", [altId, this.isTopView], 600).catch(() => {});
          await this.rpc("/engine/camera/setNeedRender", [altId, true], 500).catch(() => {});
          await new Promise((r) => setTimeout(r, 60));
          const altBb = await this.rpc("/engine/camera/getBBox", altId, 300).catch(() => null);
          if (altBb && Number.isFinite(altBb.minX) && altBb.maxX !== altBb.minX) {
            this.cameraId = altId;
            this.is2DHint = true;
            bb = altBb;
            break;
          }
        }
      }
      return { switched: true, bbox: bb };
    }

    async requestRender() {
      const camId = await this.resolveCameraId();
      await this.rpc("/engine/camera/setNeedRender", [camId, true], 800).catch(() => {});
    }

    _extractErpReactAllIds() {
      try {
        const roots = [
          document.getElementById("root"),
          document.getElementById("app"),
          document.querySelector('[class*="dfm_table"]'),
          document.getElementById("smt-engine-canvas")?.parentElement,
          document.body
        ].filter(Boolean);
        const visited = new Set();
        const queue = [];
        for (const el of roots) {
          const fk = Object.keys(el).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
          if (fk && el[fk]) queue.push(el[fk]);
        }
        let steps = 0;
        while (queue.length > 0 && steps < 600) {
          steps++;
          const node = queue.shift();
          if (!node || visited.has(node)) continue;
          visited.add(node);
          const ctxVal = node.memoizedProps && node.memoizedProps.value;
          if (ctxVal && typeof ctxVal === "object" && Array.isArray(ctxVal.allIdsData) && ctxVal.allIdsData.length > 0) {
            return ctxVal.allIdsData;
          }
          const st = node.memoizedState;
          if (st && st.memoizedState && typeof st.memoizedState === "object" && Array.isArray(st.memoizedState.allIdsData)) {
            return st.memoizedState.allIdsData;
          }
          if (node.child) queue.push(node.child);
          if (node.sibling) queue.push(node.sibling);
          if (node.return && !visited.has(node.return)) queue.push(node.return);
        }
      } catch {}
      return null;
    }

    getComponents() {
      // 1. ERP React Context allIdsData (exact ground truth on JLC ERP!)
      const erpAll = this._extractErpReactAllIds();
      if (Array.isArray(erpAll) && erpAll.length > 0) {
        return erpAll.map((c) => ({
          uniqueId: String(c.UniqueID || c.uniqueId || ""),
          designator: String(c.Designator || ""),
          code: String(c.LCSC_Component_Code || c.Component_Code || ""),
          footprint: String(c.LCSC_Package || c.Customer_Footprint_Name || ""),
          layer: String(c.Layer || "T"),
          assemblyMode: String(c.Assembly_Mode || c.Assembly_Process || ""),
          mount: c.Mount !== false,
          isPlugin: isPluginAssembly(c.Assembly_Mode, c.Assembly_Process)
        })).filter((c) => c.uniqueId);
      }

      // 2. Fallback: parse captured /engine/loadData COMPONENT records + cross-match BOM DOM rows
      const pluginDesSet = new Set();
      try {
        const rows = document.querySelectorAll('[class*="dfm_table_body"] tr, #dfm-tbody tr, table tr');
        for (const tr of rows) {
          const text = tr.textContent || "";
          if (/THT|波峰焊|插装|插件|手焊|DIP/i.test(text)) {
            const cells = tr.querySelectorAll("td");
            for (const td of cells) {
              const t = (td.textContent || "").trim();
              if (/^[A-Za-z]{1,4}\d+[A-Za-z0-9_-]*$/.test(t) && !/^C\d{4,}$/i.test(t)) {
                pluginDesSet.add(t);
              }
            }
          }
        }
      } catch {}

      const out = [];
      if (typeof this.captured.webText === "string" && this.captured.webText.includes('"COMPONENT"')) {
        const lines = this.captured.webText.split(/\r?\n/);
        for (const line of lines) {
          if (!line.startsWith('["COMPONENT"')) continue;
          try {
            const arr = JSON.parse(line);
            const uid = String(arr[1] || "");
            const meta = (arr[7] && typeof arr[7] === "object") ? arr[7] : {};
            const des = String(meta.Designator || "");
            if (!uid) continue;
            out.push({
              uniqueId: uid,
              designator: des,
              code: String(meta.Code || ""),
              footprint: String(meta.Footprint || ""),
              layer: arr[3] === 10 ? "B" : "T",
              assemblyMode: pluginDesSet.has(des) ? "thtWeld" : "smtWeld",
              mount: true,
              isPlugin: pluginDesSet.has(des)
            });
          } catch {}
        }
      }
      return out;
    }

    async setModelsVisible(uniqueIds, visible) {
      if (!Array.isArray(uniqueIds) || uniqueIds.length === 0) return 0;
      const flag = Boolean(visible);
      let ok = 0;
      const BATCH = 40;
      for (let i = 0; i < uniqueIds.length; i += BATCH) {
        const chunk = uniqueIds.slice(i, i + BATCH);
        await Promise.all(
          chunk.map((uid) =>
            this.rpc("/engine/model/setVisible", [uid, flag], 800)
              .then(() => { ok++; })
              .catch(() => {})
          )
        );
      }
      await this.requestRender();
      return ok;
    }
  }

  /* =========================================================================
   * 4. Platform Core Shell & Decoupled GitHub Wiki Plugin Marketplace
   * ========================================================================= */
  class DFMPlatformRuntime {
    constructor() {
      this.version = CORE_VERSION;
      this.SDK_VERSION = SDK_VERSION;
      this.mmToMil = MM_TO_MIL;
      this.bus = new MiniEmitter();
      this.bridge = new ERPBridge(this.bus);

      // Runtime mounted modules: id -> { def, enabled, instance, btnEl, badgeEl, disposers }
      this.modules = new Map();
      // Installed plugin records (independent of core): id -> { id, version, name, shortName, entryUrl, code, enabled, installedAt }
      this.installedStore = {};
      // Marketplace catalog fetched from GitHub Wiki Registry.md
      this.marketRegistry = null;
      this.marketSourceUsed = "";
      this.marketLoading = false;
      this.marketError = "";
      this.marketSearch = "";
      this.marketCategory = "全部";
      this.activeTab = "market";
      this.selectedDetailPluginId = null;

      // Independent update states (Core vs Individual Installed Plugins!)
      this.pendingCoreUpdate = null;      // { localVersion, remoteVersion, changelog, updatedAt, resolvedBaseUrl, manifest }
      this.pendingPluginUpdates = [];     // [{ id, name, from, to, changelog, pluginMeta }]
      this._coreUpdateNeedsReload = false;
      this._coreUpdatedVersion = "";

      this.rootEl = null;
      this.dockEl = null;
      this.dockModulesEl = null;
      this.statusDotEl = null;
      this.updateDotEl = null;
      this.popoverEl = null;
      this.hoverPanelEl = null;
      this.cmdEl = null;
      this.sideSlotEl = null;
      this.activeSidePanelId = null;
      this.activeSideOnClose = null;
      this.updateCardEl = null;
      this.toastEl = null;
      this.modalEl = null;
      this.mgrMenuEl = null;
      this.toastTimer = 0;
      this._dockCollapsed = Boolean(storageGet("dock_collapsed", false));
      this._glassTheme = storageGet("glass_theme", "light") === "dark" ? "dark" : "light";
      this._pinnedIds = storageGet("pinned_modules", null); // null => auto-pin first 4
      this._autoCheckScheduled = false;
      this._uiReady = false;
      this.__initialized = true;

      this._initUIWhenDomReady();
      this._bindGlobalShortcuts();
    }

    _initUIWhenDomReady() {
      const isDfmUrl = /dfm|render_preview/i.test(location.href);
      const isErpAppUrl = /jlcerp\.com|engineering\/smt|smtEngineering|erp_date_guard_sandbox|better_erp_sandbox/i.test(location.href);
      const mount = () => {
        if (this._uiReady) return;
        if (!document.body) return;
        const isLargeEnough = (window.innerWidth || 0) >= 420 && (window.innerHeight || 0) >= 240;
        if (!isDfmUrl && !(isErpAppUrl && isLargeEnough) && !this.bridge.engineReady && !document.getElementById("smt-engine-canvas") && !global._MSG_BUS_) {
          return;
        }
        this._uiReady = true;
        this._ensureStyles();
        this._createShellDom();
        this._bootInstalledPlugins();
        this._mountAllRegisteredModules();
        this._updateEngineDot();
        this._scheduleAutoChecks();
      };
      if (document.body) mount();
      else document.addEventListener("DOMContentLoaded", mount, { once: true });

      this.bus.on("engine:ready", () => {
        if (!this._uiReady) mount();
        this._updateEngineDot();
      });
      this.bus.on("engine:canvasChanged", () => {
        if (!this._uiReady) mount();
      });
    }

    _ensureStyles() {
      if (document.getElementById("dfmp-core-style")) return;
      if (global.__DFM_PLATFORM_CSS__) {
        const st = document.createElement("style");
        st.id = "dfmp-core-style";
        st.textContent = global.__DFM_PLATFORM_CSS__;
        (document.head || document.documentElement).appendChild(st);
      }
    }

    async _bootInstalledPlugins() {
      const host = getHost();
      try {
        const stored = typeof host.getInstalledPlugins === "function"
          ? await Promise.resolve(host.getInstalledPlugins())
          : storageGet("installed_plugins_v2", {});
        this.installedStore = (stored && typeof stored === "object") ? { ...stored } : {};
      } catch {
        this.installedStore = {};
      }

      if (Object.keys(this.installedStore).length > 0) {
        storageSet("default_plugins_seeded_v1", true);
      } else if (!storageGet("default_plugins_seeded_v1", false)) {
        // First-time install: seed defaultInstalled plugins immediately if offline bank is present
        await this._seedDefaultPluginsFromOfflineBank();
      }

      // Execute each user-installed plugin independently
      for (const rec of Object.values(this.installedStore)) {
        if (!rec || !rec.id || !rec.code) continue;
        if (this.modules.has(rec.id)) continue;
        try {
          await this._execPluginCode(rec.code, `installed/${rec.id}@${rec.version || "1.0.0"}.js`);
        } catch (err) {
          console.error(`[DFMP] 启动已安装插件失败 (${rec.id}):`, err);
        }
      }
      this._syncInstalledAndMarketUI();
    }

    async _seedDefaultPluginsFromOfflineBank() {
      const reg = global.__DFM_OFFLINE_REGISTRY__;
      const bank = global.__DFM_OFFLINE_PLUGIN_BANK__;
      if (!reg || !Array.isArray(reg.plugins) || !bank) return false;
      const defaults = reg.plugins.filter((p) => p && p.id && p.defaultInstalled === true && bank[p.id]);
      if (defaults.length === 0) return false;
      const host = getHost();
      for (const pm of defaults) {
        const rec = {
          id: String(pm.id),
          name: pm.name || pm.id,
          shortName: pm.shortName || pm.name || pm.id,
          version: pm.version || "1.0.0",
          category: pm.category || "",
          description: pm.description || "",
          entryUrl: pm.entryUrl || "",
          wikiDocUrl: pm.wikiDocUrl || "",
          enabled: true,
          code: bank[pm.id],
          installedAt: new Date().toISOString()
        };
        this.installedStore[rec.id] = rec;
        if (typeof host.saveInstalledPlugin === "function") {
          await Promise.resolve(host.saveInstalledPlugin(rec));
        } else {
          storageSet("installed_plugins_v2", this.installedStore);
        }
      }
      storageSet("default_plugins_seeded_v1", true);
      return true;
    }

    async _maybeSeedDefaultPluginsFromMarket() {
      if (storageGet("default_plugins_seeded_v1", false)) return;
      if (Object.keys(this.installedStore).length > 0) {
        storageSet("default_plugins_seeded_v1", true);
        return;
      }
      const catalog = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins))
        ? this.marketRegistry.plugins
        : [];
      const defaults = catalog.filter((p) => p && p.id && p.defaultInstalled === true);
      if (defaults.length === 0) return;
      storageSet("default_plugins_seeded_v1", true);
      const installedNames = [];
      for (const pm of defaults) {
        const res = await this.installOrUpdatePlugin(pm, { isUpdate: false, silent: true });
        if (res && res.ok) installedNames.push(pm.name || pm.id);
      }
      if (installedNames.length > 0) {
        this.toast(`已默认安装「${installedNames.join("、")}」（可在插件市场自由卸载）`, 3600, "ok");
      }
    }

    async _execPluginCode(code, label) {
      const host = getHost();
      if (typeof host.execPluginCode === "function") {
        return await Promise.resolve(host.execPluginCode(code, label));
      }
      const fn = new Function("window", `${code}\n//# sourceURL=dfmp://${label}`);
      fn(global);
      return true;
    }

    _createShellDom() {
      let root = document.getElementById("dfm-platform-root");
      if (!root) {
        root = document.createElement("div");
        root.id = "dfm-platform-root";
        document.body.appendChild(root);
      }
      this.rootEl = root;
      root.classList.toggle("theme-dark", this._glassTheme === "dark");

      // Low-profile adaptive icon-first floating dock (default: vertical right-edge translucent rail)
      const dock = document.createElement("div");
      dock.className = "dfmp-dock vertical";
      dock.innerHTML = `
        <div class="dfmp-dock-handle" id="dfmp-dock-handle" title="单击折叠/展开 · 按住拖动位置（靠左右边自动贴边竖排）">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="3"></rect>
            <rect x="9" y="9" width="6" height="6" rx="1"></rect>
          </svg>
          <span class="dfmp-status-dot" id="dfmp-status-dot"></span>
        </div>
        <span class="dfmp-dock-sep" id="dfmp-dock-sep-left"></span>
        <div class="dfmp-dock-modules" id="dfmp-dock-modules"></div>
        <span class="dfmp-dock-sep" id="dfmp-dock-sep-right"></span>
        <div class="dfmp-dock-extra">
          <button class="dfmp-icon-btn" id="dfmp-btn-more" data-tip="全部工具 & 快捷命令 (Alt+K)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="1.5"></circle>
              <circle cx="12" cy="5" r="1.5"></circle>
              <circle cx="12" cy="19" r="1.5"></circle>
            </svg>
          </button>
          <button class="dfmp-icon-btn" id="dfmp-btn-manager" data-tip="插件市场 (按需安装/升级)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
              <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
              <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
              <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
            </svg>
            <span class="dfmp-update-dot" id="dfmp-update-dot"></span>
          </button>
        </div>
      `;
      root.appendChild(dock);
      this.dockEl = dock;
      this.dockModulesEl = dock.querySelector("#dfmp-dock-modules");
      this.statusDotEl = dock.querySelector("#dfmp-status-dot");
      this.updateDotEl = dock.querySelector("#dfmp-update-dot");

      this._restoreDockLayout();
      this._makeDraggable(dock, dock.querySelector("#dfmp-dock-handle"));

      // Overflow Tool Popover (cleanly houses 5~20+ plugins without widening dock)
      const popover = document.createElement("div");
      popover.className = "dfmp-popover";
      popover.innerHTML = `
        <div class="dfmp-pop-head">
          <span>已安装工具</span>
          <button class="dfmp-pop-link" id="dfmp-pop-cmd" title="打开命令面板">Alt+K 搜功能</button>
        </div>
        <div class="dfmp-pop-body" id="dfmp-pop-body"></div>
        <div class="dfmp-pop-foot">
          <button class="dfmp-pop-link" id="dfmp-pop-theme">${this._glassTheme === "dark" ? `${ICONS.sun}<span>切换浅色玻璃</span>` : `${ICONS.moon}<span>切换深色玻璃</span>`}</button>
          <button class="dfmp-pop-link" id="dfmp-pop-market"><span>插件市场</span>${ICONS.ext}</button>
        </div>
      `;
      root.appendChild(popover);
      this.popoverEl = popover;

      dock.querySelector("#dfmp-btn-more").addEventListener("click", (e) => {
        e.stopPropagation();
        this._togglePopover();
      });
      popover.querySelector("#dfmp-pop-cmd").addEventListener("click", () => {
        this._closePopover();
        this.openCommandPalette();
      });
      popover.querySelector("#dfmp-pop-theme").addEventListener("click", () => {
        this.toggleGlassTheme();
      });
      popover.querySelector("#dfmp-pop-market").addEventListener("click", () => {
        this._closePopover();
        this.openManager("market");
      });
      document.addEventListener("pointerdown", (e) => {
        if (this.popoverEl && this.popoverEl.classList.contains("open")) {
          if (!this.popoverEl.contains(e.target) && !this.dockEl.contains(e.target)) {
            this._closePopover();
          }
        }
      });

      // Quick Command Palette (Alt + K)
      const cmdBackdrop = document.createElement("div");
      cmdBackdrop.className = "dfmp-cmd-backdrop";
      cmdBackdrop.innerHTML = `
        <div class="dfmp-cmd-box">
          <div class="dfmp-cmd-input-wrap">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--dfmp-ink-2);flex:0 0 auto;">
              <circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" class="dfmp-cmd-input" id="dfmp-cmd-input" placeholder="输入功能名称或命令（如 测距 / 市场 / 主题）..." />
          </div>
          <div class="dfmp-cmd-list" id="dfmp-cmd-list"></div>
          <div class="dfmp-cmd-foot">
            <span>↑↓ 选择 · Enter 执行 · Esc 关闭</span>
            <span>快捷键 Alt+K</span>
          </div>
        </div>
      `;
      root.appendChild(cmdBackdrop);
      this.cmdEl = cmdBackdrop;
      this._bindCommandPalette(cmdBackdrop);

      // Unified Exclusive Side Panel Slot (ready for future DFM / Probe / Stencil / CAM modules!)
      const sideSlot = document.createElement("aside");
      sideSlot.className = "dfmp-side-slot";
      sideSlot.innerHTML = `
        <div class="dfmp-side-head">
          <div class="dfmp-side-title">
            <span id="dfmp-side-title-text">工具面板</span>
            <span class="dfmp-tag" id="dfmp-side-badge" style="display:none;"></span>
          </div>
          <button class="dfmp-close-btn" id="dfmp-side-close" title="关闭面板">${ICONS.close}</button>
        </div>
        <div class="dfmp-side-body" id="dfmp-side-body"></div>
      `;
      root.appendChild(sideSlot);
      this.sideSlotEl = sideSlot;
      sideSlot.querySelector("#dfmp-side-close").addEventListener("click", () => this.closeSidePanel());

      // Toast
      const toast = document.createElement("div");
      toast.className = "dfmp-toast";
      root.appendChild(toast);
      this.toastEl = toast;

      // Bottom-Right Non-Blocking Update Confirmation Card (distinguishes Plugin Updates vs Core Updates!)
      const updateCard = document.createElement("div");
      updateCard.className = "dfmp-update-card";
      updateCard.innerHTML = `
        <div class="dfmp-uc-head">
          <div class="dfmp-uc-title">
            ${ICONS.update}
            <span id="dfmp-uc-heading">发现功能插件新版本</span>
            <span class="dfmp-uc-ver" id="dfmp-uc-ver"></span>
          </div>
          <button class="dfmp-close-btn" id="dfmp-uc-close" title="稍后再说">${ICONS.close}</button>
        </div>
        <div class="dfmp-uc-changelog" id="dfmp-uc-changelog"></div>
        <div class="dfmp-uc-actions">
          <button class="dfmp-uc-link-btn" id="dfmp-uc-ignore" title="此版本不再主动弹窗提醒">忽略此次</button>
          <button class="dfmp-btn" id="dfmp-uc-open-market" style="height:28px;font-size:12px;">查看详情</button>
          <button class="dfmp-btn primary" id="dfmp-uc-apply" style="height:28px;font-size:12px;">立即更新</button>
        </div>
      `;
      root.appendChild(updateCard);
      this.updateCardEl = updateCard;

      updateCard.querySelector("#dfmp-uc-close").addEventListener("click", () => {
        updateCard.classList.remove("open");
      });
      updateCard.querySelector("#dfmp-uc-open-market").addEventListener("click", () => {
        updateCard.classList.remove("open");
        this.openManager(this.pendingPluginUpdates.length > 0 ? "installed" : "settings");
      });
      updateCard.querySelector("#dfmp-uc-ignore").addEventListener("click", () => {
        const sig = this._getUpdateSignature();
        if (sig) storageSet("ignored_update_sig", sig);
        updateCard.classList.remove("open");
        this.toast("已忽略本次提醒（有更新的版本发布时会再次提醒）");
      });
      updateCard.querySelector("#dfmp-uc-apply").addEventListener("click", async () => {
        await this._applyPromptUpdates();
      });

      // Ultra-Low-Entropy Compact Marketplace Modal (First Screen = ONLY Showcase Wall; Secondary Info -> Secondary Menu!)
      const backdrop = document.createElement("div");
      backdrop.className = "dfmp-modal-backdrop";
      backdrop.innerHTML = `
        <div class="dfmp-modal dfmp-market-modal" role="dialog" aria-label="SMT DFM 插件市场">
          <div class="dfmp-modal-head">
            <div class="dfmp-modal-title">
              <span>插件市场</span>
              <div class="dfmp-seg-nav">
                <button class="dfmp-seg-btn active" data-tab="market">
                  <span>展墙</span>
                  <span class="dfmp-seg-cnt" id="dfmp-tab-cnt-market">0</span>
                </button>
                <button class="dfmp-seg-btn" data-tab="installed">
                  <span>已装</span>
                  <span class="dfmp-seg-cnt" id="dfmp-tab-cnt-installed">0</span>
                </button>
              </div>
            </div>
            <div class="dfmp-head-actions">
              <button class="dfmp-head-ico-btn" id="dfmp-btn-toggle-search" title="搜索与分类筛选">${ICONS.search}</button>
              <button class="dfmp-head-ico-btn" id="dfmp-btn-mgr-menu" title="更多操作与设置">
                ${ICONS.moreH}
                <span class="dfmp-update-dot" id="dfmp-tab-cnt-core" style="top:3px;right:3px;"></span>
              </button>
              <button class="dfmp-head-ico-btn" id="dfmp-mgr-close" title="关闭">${ICONS.close}</button>
            </div>
          </div>

          <div class="dfmp-modal-body" style="padding:12px 14px;">
            <!-- Tab 1: Pure First-Screen 3D Trophy Showcase Wall + Dedicated Detail Page -->
            <div class="dfmp-tab-pane active" id="dfmp-pane-market">
              <div id="dfmp-market-wall-view" style="display:flex;flex-direction:column;gap:8px;">
                <div class="dfmp-search-drawer" id="dfmp-search-drawer">
                  <input type="text" class="dfmp-input" id="dfmp-market-search" placeholder="搜索插件名称、标签或功能..." />
                  <div class="dfmp-cat-pills" id="dfmp-cat-pills"></div>
                </div>
                <div class="dfmp-trophy-wall">
                  <div class="dfmp-trophy-grid" id="dfmp-market-list"></div>
                </div>
              </div>
              <div class="dfmp-detail-view" id="dfmp-market-detail-view"></div>
            </div>

            <!-- Tab 2: Installed Plugins -->
            <div class="dfmp-tab-pane" id="dfmp-pane-installed">
              <div class="dfmp-mgr-update-banner" id="dfmp-installed-update-banner">
                <span id="dfmp-installed-update-text">有已安装的功能可单独升级</span>
                <button class="dfmp-btn warn" id="dfmp-btn-update-all-plugins" style="height:26px;font-size:11.5px;">全部单独升级</button>
              </div>
              <div class="dfmp-section-title">
                <span>已安装功能</span>
                <span style="font-weight:400;color:var(--dfmp-ink-2);" id="dfmp-mgr-engine-state">等待 3D 引擎...</span>
              </div>
              <div class="dfmp-module-list" id="dfmp-installed-list"></div>
            </div>

            <!-- Secondary View: Core & Marketplace Source Settings (opened from Secondary Menu!) -->
            <div class="dfmp-tab-pane" id="dfmp-pane-settings">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
                <button class="dfmp-btn" id="dfmp-settings-back" style="height:26px;font-size:11.5px;">${ICONS.arrowLeft}<span>返回展墙</span></button>
                <span class="dfmp-tag" id="dfmp-mgr-mode">Core v${CORE_VERSION}</span>
              </div>

              <div class="dfmp-mgr-update-banner" id="dfmp-core-update-banner">
                <span id="dfmp-core-update-text">主插件平台发现新版本</span>
                <button class="dfmp-btn primary" id="dfmp-btn-apply-core" style="height:26px;font-size:11.5px;">更新主插件</button>
              </div>

              <div>
                <div class="dfmp-section-title">
                  <span>GitHub Wiki 插件市场源</span>
                  <span style="font-weight:400;color:var(--dfmp-ink-2);">功能按需下载、单独升级</span>
                </div>
                <div class="dfmp-update-box">
                  <div class="dfmp-input-row">
                    <input type="text" class="dfmp-input" id="dfmp-inp-registry-url" placeholder="${DEFAULT_REGISTRY_SOURCES[0]}" />
                    <button class="dfmp-btn primary" id="dfmp-btn-save-registry">保存并刷新</button>
                  </div>
                  <div class="dfmp-update-msg" id="dfmp-registry-msg">默认读取 GitHub Wiki Registry，失败时自动降级仓库清单</div>
                </div>
              </div>

              <div>
                <div class="dfmp-section-title">
                  <span>主插件核心更新源</span>
                  <span style="font-weight:400;color:var(--dfmp-ink-2);">Core v${CORE_VERSION}</span>
                </div>
                <div class="dfmp-update-box">
                  <div class="dfmp-input-row">
                    <input type="text" class="dfmp-input" id="dfmp-inp-core-url" placeholder="${DEFAULT_CORE_UPDATE_BASE}" />
                    <button class="dfmp-btn" id="dfmp-btn-probe-core">检测主插件更新</button>
                  </div>
                  <div style="display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
                    <div class="dfmp-update-msg" id="dfmp-core-msg">主插件升级不影响已选功能</div>
                    <div style="display:flex;gap:6px;">
                      <button class="dfmp-btn" id="dfmp-btn-restore-defaults" style="height:26px;font-size:11.5px;">恢复默认源</button>
                      <button class="dfmp-btn danger-outline" id="dfmp-btn-clear-cache" style="height:26px;font-size:11.5px;">清空缓存</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      root.appendChild(backdrop);
      this.modalEl = backdrop;

      // Secondary Menu mounted directly on root (position:fixed so never clipped by compact modal!)
      const mgrMenu = document.createElement("div");
      mgrMenu.className = "dfmp-mgr-menu";
      mgrMenu.id = "dfmp-mgr-menu";
      mgrMenu.innerHTML = `
        <button class="dfmp-menu-item" id="dfmp-btn-refresh-market">
          <span class="dfmp-menu-item-l">${ICONS.refresh}<span>刷新市场目录</span></span>
        </button>
        <button class="dfmp-menu-item" id="dfmp-menu-theme">
          <span class="dfmp-menu-item-l">${this._glassTheme === "dark" ? ICONS.sun : ICONS.moon}<span>${this._glassTheme === "dark" ? "切换浅色风格" : "切换深色风格"}</span></span>
        </button>
        <button class="dfmp-menu-item" id="dfmp-menu-settings">
          <span class="dfmp-menu-item-l">${ICONS.sliders}<span>更新源与主程序设置</span></span>
        </button>
        <button class="dfmp-menu-item" id="dfmp-btn-reset-pos">
          <span class="dfmp-menu-item-l">${ICONS.resetPos}<span>重置悬浮条位置</span></span>
        </button>
        <div class="dfmp-menu-sep"></div>
        <a class="dfmp-menu-item" href="${DEFAULT_WIKI_PAGE_URL}/Registry" target="_blank" rel="noopener noreferrer">
          <span class="dfmp-menu-item-l">${ICONS.book}<span>GitHub Wiki 展示墙</span></span>
          ${ICONS.ext}
        </a>
        <div class="dfmp-menu-sep"></div>
        <div class="dfmp-menu-meta" id="dfmp-mgr-foot-info">Core v${CORE_VERSION}</div>
        <div class="dfmp-menu-meta" id="dfmp-market-status" style="padding-top:0;">就绪</div>
      `;
      root.appendChild(mgrMenu);
      this.mgrMenuEl = mgrMenu;

      // Floating Hover Detail Panel for Trophy Showcase slots
      const hoverPanel = document.createElement("div");
      hoverPanel.className = "dfmp-hover-panel";
      root.appendChild(hoverPanel);
      this.hoverPanelEl = hoverPanel;

      this._bindModalEvents(dock, backdrop);
    }

    _bindModalEvents(dock, backdrop) {
      dock.querySelector("#dfmp-btn-manager").addEventListener("click", () => this.openManager());
      backdrop.querySelector("#dfmp-mgr-close").addEventListener("click", () => this.closeManager());
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) this.closeManager();
      });

      // Segmented top tabs
      for (const btn of backdrop.querySelectorAll(".dfmp-seg-btn")) {
        btn.addEventListener("click", () => {
          if (btn.dataset.tab === "market") this.selectedDetailPluginId = null;
          this._switchTab(btn.dataset.tab);
        });
      }

      // Collapsible search drawer toggle
      const searchDrawer = backdrop.querySelector("#dfmp-search-drawer");
      const btnToggleSearch = backdrop.querySelector("#dfmp-btn-toggle-search");
      const searchInp = backdrop.querySelector("#dfmp-market-search");
      btnToggleSearch.addEventListener("click", () => {
        if (this.activeTab !== "market" || this.selectedDetailPluginId) {
          this.selectedDetailPluginId = null;
          this._switchTab("market");
          this._renderMarketList();
        }
        const open = searchDrawer.classList.toggle("open");
        btnToggleSearch.classList.toggle("active", open);
        if (open) setTimeout(() => searchInp.focus(), 20);
        else {
          searchInp.value = "";
          this.marketSearch = "";
          this.marketCategory = "全部";
          this._renderMarketCategories();
          this._renderMarketList();
        }
      });

      // Secondary menu dropdown (fixed-positioned on root, never clipped by modal!)
      const mgrMenu = this.mgrMenuEl;
      const btnMgrMenu = backdrop.querySelector("#dfmp-btn-mgr-menu");
      this._closeMgrMenu = () => {
        if (mgrMenu) mgrMenu.classList.remove("open");
        if (btnMgrMenu) btnMgrMenu.classList.remove("active");
      };
      btnMgrMenu.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !mgrMenu.classList.contains("open");
        if (willOpen) {
          const r = btnMgrMenu.getBoundingClientRect();
          const menuW = 204;
          const left = Math.max(8, Math.min(window.innerWidth - menuW - 8, r.right - menuW));
          const top = Math.max(8, Math.min(window.innerHeight - 220, r.bottom + 6));
          mgrMenu.style.left = `${Math.round(left)}px`;
          mgrMenu.style.top = `${Math.round(top)}px`;
          mgrMenu.classList.add("open");
          btnMgrMenu.classList.add("active");
        } else {
          this._closeMgrMenu();
        }
      });
      document.addEventListener("pointerdown", (e) => {
        if (mgrMenu && mgrMenu.classList.contains("open")) {
          if (!mgrMenu.contains(e.target) && !btnMgrMenu.contains(e.target)) {
            this._closeMgrMenu();
          }
        }
      });

      mgrMenu.querySelector("#dfmp-menu-theme").addEventListener("click", () => {
        this._closeMgrMenu();
        this.toggleGlassTheme();
      });
      mgrMenu.querySelector("#dfmp-menu-settings").addEventListener("click", () => {
        this._closeMgrMenu();
        this._switchTab("settings");
      });
      backdrop.querySelector("#dfmp-settings-back").addEventListener("click", () => {
        this._switchTab("market");
      });

      // Marketplace search & refresh
      searchInp.addEventListener("input", () => {
        this.marketSearch = searchInp.value.trim().toLowerCase();
        this._renderMarketList();
      });
      mgrMenu.querySelector("#dfmp-btn-refresh-market").addEventListener("click", () => {
        this._closeMgrMenu();
        this.refreshMarketplace({ silent: false, forcePrompt: false });
      });

      // Batch update installed plugins (independent of core!)
      backdrop.querySelector("#dfmp-btn-update-all-plugins").addEventListener("click", async () => {
        await this.updateAllInstalledPlugins();
      });

      // Settings: Registry URL
      const inpReg = backdrop.querySelector("#dfmp-inp-registry-url");
      const regMsg = backdrop.querySelector("#dfmp-registry-msg");
      backdrop.querySelector("#dfmp-btn-save-registry").addEventListener("click", async () => {
        const clean = normalizeRegistryUrl(inpReg.value) || DEFAULT_REGISTRY_SOURCES[0];
        inpReg.value = clean;
        storageSet("registry_url", clean);
        const host = getHost();
        if (typeof host.setRegistryUrl === "function") host.setRegistryUrl(clean);
        regMsg.textContent = "已保存市场源，正在刷新插件目录...";
        regMsg.className = "dfmp-update-msg";
        const res = await this.refreshMarketplace({ silent: false });
        regMsg.textContent = res.ok ? `刷新成功（来源：${this.marketSourceUsed}）` : (res.message || "刷新失败");
        regMsg.className = "dfmp-update-msg " + (res.ok ? "ok" : "err");
      });

      // Settings: Core URL & one-button Check -> Update -> Reload flow (no need to leave Settings!)
      const inpCore = backdrop.querySelector("#dfmp-inp-core-url");
      const coreMsg = backdrop.querySelector("#dfmp-core-msg");
      const btnProbeCore = backdrop.querySelector("#dfmp-btn-probe-core");
      inpCore.addEventListener("input", () => {
        if (this.pendingCoreUpdate || this._coreUpdateNeedsReload) {
          this.pendingCoreUpdate = null;
          this._coreUpdateNeedsReload = false;
          this._syncCoreActionButton();
        }
      });
      btnProbeCore.addEventListener("click", async () => {
        if (this._coreUpdateNeedsReload) {
          location.reload();
          return;
        }
        if (this.pendingCoreUpdate) {
          btnProbeCore.disabled = true;
          btnProbeCore.textContent = "更新中...";
          coreMsg.textContent = `正在下载主插件 v${this.pendingCoreUpdate.remoteVersion}...`;
          coreMsg.className = "dfmp-update-msg";
          try {
            const upRes = await this.applyCoreUpdate();
            if (upRes && upRes.ok) {
              coreMsg.textContent = `已更新至 v${this._coreUpdatedVersion || upRes.version}，点击右侧按钮或按 F5 刷新生效`;
              coreMsg.className = "dfmp-update-msg ok";
            } else {
              coreMsg.textContent = (upRes && upRes.message) || "主插件更新失败";
              coreMsg.className = "dfmp-update-msg err";
            }
          } finally {
            btnProbeCore.disabled = false;
            this._syncCoreActionButton();
          }
          return;
        }

        const clean = normalizeUpdateBaseUrl(inpCore.value) || DEFAULT_CORE_UPDATE_BASE;
        inpCore.value = clean;
        storageSet("core_update_base_url", clean);
        const host = getHost();
        if (typeof host.setCoreBaseUrl === "function") host.setCoreBaseUrl(clean);
        btnProbeCore.disabled = true;
        btnProbeCore.textContent = "检测中...";
        coreMsg.textContent = "正在检测主插件核心版本...";
        coreMsg.className = "dfmp-update-msg";
        try {
          const res = await this.probeCoreUpdate({ baseUrl: clean, silent: false, forceShowPrompt: false });
          if (!res.ok) {
            coreMsg.textContent = res.message || "检测失败";
            coreMsg.className = "dfmp-update-msg err";
          } else if (res.hasUpdate) {
            coreMsg.textContent = `发现新版本 v${res.remoteVersion}（当前 v${res.localVersion}），点击右侧按钮直接更新`;
            coreMsg.className = "dfmp-update-msg ok";
          } else {
            coreMsg.textContent = `主插件已是最新版本 v${res.localVersion}`;
            coreMsg.className = "dfmp-update-msg ok";
          }
        } finally {
          btnProbeCore.disabled = false;
          this._syncCoreActionButton();
        }
      });

      backdrop.querySelector("#dfmp-btn-apply-core").addEventListener("click", async () => {
        await this.applyCoreUpdate();
      });

      backdrop.querySelector("#dfmp-btn-restore-defaults").addEventListener("click", () => {
        inpReg.value = DEFAULT_REGISTRY_SOURCES[0];
        inpCore.value = DEFAULT_CORE_UPDATE_BASE;
        storageSet("registry_url", DEFAULT_REGISTRY_SOURCES[0]);
        storageSet("core_update_base_url", DEFAULT_CORE_UPDATE_BASE);
        const host = getHost();
        if (typeof host.setRegistryUrl === "function") host.setRegistryUrl(DEFAULT_REGISTRY_SOURCES[0]);
        if (typeof host.setCoreBaseUrl === "function") host.setCoreBaseUrl(DEFAULT_CORE_UPDATE_BASE);
        coreMsg.textContent = "已恢复默认 GitHub Wiki 插件市场源与核心更新源";
        coreMsg.className = "dfmp-update-msg ok";
      });

      backdrop.querySelector("#dfmp-btn-clear-cache").addEventListener("click", async () => {
        const host = getHost();
        if (typeof host.clearCache === "function") await host.clearCache();
        for (const id of Array.from(this.modules.keys())) {
          this._unmountModule(id);
          this.modules.delete(id);
        }
        this.installedStore = {};
        this.pendingCoreUpdate = null;
        this.pendingPluginUpdates = [];
        storageSet("ignored_update_sig", "");
        storageSet("default_plugins_seeded_v1", false);
        this._syncInstalledAndMarketUI();
        this.toast("已清空已安装插件与更新缓存");
      });

      mgrMenu.querySelector("#dfmp-btn-reset-pos").addEventListener("click", () => {
        this._closeMgrMenu();
        this._dockCollapsed = false;
        storageSet("dock_collapsed", false);
        storageSet("dock_pos_v2", null);
        this._applyDefaultDockPosition();
        this.toast("已重置悬浮工具条至右侧默认位置");
      });
    }

    _applyDefaultDockPosition() {
      if (!this.dockEl) return;
      this.dockEl.style.left = "auto";
      this.dockEl.style.right = "14px";
      this.dockEl.style.top = "64px";
      this.dockEl.classList.add("vertical");
      this.dockEl.classList.remove("snap-left");
      this.dockEl.classList.toggle("collapsed", this._dockCollapsed);
    }

    _restoreDockLayout() {
      const saved = storageGet("dock_pos_v2", null);
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        const maxLeft = Math.max(8, window.innerWidth - 46);
        const maxTop = Math.max(8, window.innerHeight - 46);
        const l = Math.min(maxLeft, Math.max(8, saved.left));
        const t = Math.min(maxTop, Math.max(8, saved.top));
        this.dockEl.style.right = "auto";
        this.dockEl.style.left = l + "px";
        this.dockEl.style.top = t + "px";
        const isVert = saved.vertical !== undefined ? Boolean(saved.vertical) : (l <= 34 || l >= window.innerWidth - 78);
        this.dockEl.classList.toggle("vertical", isVert);
        this.dockEl.classList.toggle("snap-left", l <= 34);
        this.dockEl.classList.toggle("collapsed", this._dockCollapsed);
      } else {
        this._applyDefaultDockPosition();
      }
    }

    toggleDockCollapsed(forceState) {
      this._dockCollapsed = forceState === undefined ? !this._dockCollapsed : Boolean(forceState);
      storageSet("dock_collapsed", this._dockCollapsed);
      if (this.dockEl) this.dockEl.classList.toggle("collapsed", this._dockCollapsed);
      if (this._dockCollapsed) this._closePopover();
    }

    toggleGlassTheme() {
      this._glassTheme = this._glassTheme === "dark" ? "light" : "dark";
      storageSet("glass_theme", this._glassTheme);
      if (this.rootEl) this.rootEl.classList.toggle("theme-dark", this._glassTheme === "dark");
      const themeBtn = this.popoverEl ? this.popoverEl.querySelector("#dfmp-pop-theme") : null;
      if (themeBtn) {
        themeBtn.innerHTML = this._glassTheme === "dark"
          ? `${ICONS.sun}<span>切换浅色玻璃</span>`
          : `${ICONS.moon}<span>切换深色玻璃</span>`;
      }
      const menuThemeBtn = this.mgrMenuEl ? this.mgrMenuEl.querySelector("#dfmp-menu-theme") : null;
      if (menuThemeBtn) {
        menuThemeBtn.innerHTML = `<span class="dfmp-menu-item-l">${this._glassTheme === "dark" ? ICONS.sun : ICONS.moon}<span>${this._glassTheme === "dark" ? "切换浅色风格" : "切换深色风格"}</span></span>`;
      }
      if (this.cmdEl && this.cmdEl.classList.contains("open")) this._renderCmdPalette?.();
      if (this.modalEl && this.modalEl.classList.contains("open")) {
        this._renderMarketList();
        if (this.selectedDetailPluginId) this._renderDetailView();
      }
      this.bus.emit("theme:changed", { theme: this._glassTheme });
      this.toast(this._glassTheme === "dark" ? "已切换为深色磨砂风格" : "已切换为浅色磨砂风格");
    }

    openSidePanel(opts) {
      if (!this.sideSlotEl || !opts) return;
      const { id, title = "工具面板", badge = "", contentEl, width = 368, onClose = null } = opts;
      if (this.activeSidePanelId && this.activeSidePanelId !== id && typeof this.activeSideOnClose === "function") {
        try { this.activeSideOnClose(); } catch {}
      }
      this.activeSidePanelId = id || "custom";
      this.activeSideOnClose = onClose;
      this.sideSlotEl.style.width = `${Math.max(280, Math.min(540, Number(width) || 368))}px`;
      this.sideSlotEl.querySelector("#dfmp-side-title-text").textContent = title;
      const bEl = this.sideSlotEl.querySelector("#dfmp-side-badge");
      bEl.textContent = badge;
      bEl.style.display = badge ? "inline-flex" : "none";
      const bodyEl = this.sideSlotEl.querySelector("#dfmp-side-body");
      bodyEl.innerHTML = "";
      if (contentEl) bodyEl.appendChild(contentEl);
      this.sideSlotEl.classList.add("open");
    }

    closeSidePanel(onlyId) {
      if (!this.sideSlotEl) return;
      if (onlyId && this.activeSidePanelId !== onlyId) return;
      this.sideSlotEl.classList.remove("open");
      const cb = this.activeSideOnClose;
      this.activeSidePanelId = null;
      this.activeSideOnClose = null;
      if (typeof cb === "function") {
        try { cb(); } catch {}
      }
    }

    _togglePopover() {
      if (!this.popoverEl) return;
      if (this.popoverEl.classList.contains("open")) {
        this._closePopover();
        return;
      }
      this._renderPopoverTools();
      const dr = this.dockEl.getBoundingClientRect();
      const popW = 268;
      let left = dr.left - popW - 8;
      if (left < 10) left = Math.min(window.innerWidth - popW - 10, dr.right + 8);
      let top = Math.max(10, Math.min(window.innerHeight - 280, dr.top));
      this.popoverEl.style.left = left + "px";
      this.popoverEl.style.top = top + "px";
      this.popoverEl.classList.add("open");
    }

    _closePopover() {
      if (this.popoverEl) this.popoverEl.classList.remove("open");
    }

    _renderPopoverTools() {
      if (!this.popoverEl) return;
      const body = this.popoverEl.querySelector("#dfmp-pop-body");
      body.innerHTML = "";
      const enabledMods = Array.from(this.modules.entries()).filter(([, r]) => r.enabled);
      if (enabledMods.length === 0) {
        body.innerHTML = `<div style="padding:14px 8px;text-align:center;color:var(--dfmp-ink-2);font-size:11.5px;">暂未安装功能，点右下角进入插件市场挑选</div>`;
        return;
      }
      for (const [id, rec] of enabledMods) {
        const isAct = Boolean(rec.instance && typeof rec.instance.isActive === "function" && rec.instance.isActive());
        const btn = document.createElement("button");
        btn.className = "dfmp-pop-item" + (isAct ? " active" : "");
        btn.innerHTML = `
          <span class="dfmp-pop-item-left">
            ${rec.def.icon || ""}
            <span>${this._esc(rec.def.name || id)}</span>
          </span>
          ${rec.def.shortcut ? `<span class="dfmp-pop-kbd">${this._esc(rec.def.shortcut)}</span>` : ""}
        `;
        btn.addEventListener("click", () => {
          this._closePopover();
          if (rec.instance && typeof rec.instance.toggle === "function") rec.instance.toggle();
        });
        body.appendChild(btn);
      }
    }

    _bindCommandPalette(backdrop) {
      const inp = backdrop.querySelector("#dfmp-cmd-input");
      const list = backdrop.querySelector("#dfmp-cmd-list");
      let selectedIdx = 0;
      let currentItems = [];

      const render = () => {
        const q = inp.value.trim().toLowerCase();
        const items = [];
        for (const [id, rec] of this.modules.entries()) {
          if (!rec.enabled) continue;
          items.push({
            label: rec.def.name || id,
            sub: rec.def.shortcut ? `快捷键 ${rec.def.shortcut}` : "已安装功能",
            keywords: `${id} ${rec.def.name || ""} ${rec.def.shortName || ""} ${rec.def.description || ""}`.toLowerCase(),
            run: () => rec.instance && typeof rec.instance.toggle === "function" && rec.instance.toggle()
          });
        }
        items.push(
          { label: "打开 GitHub Wiki 插件市场", sub: "安装 / 卸载 / 升级功能", keywords: "插件市场 market store install", run: () => this.openManager("market") },
          { label: "切换深色 / 浅色磨砂主题", sub: this._glassTheme === "dark" ? "当前：深色" : "当前：浅色", keywords: "主题 深色 浅色 theme dark light", run: () => this.toggleGlassTheme() },
          { label: this._dockCollapsed ? "展开悬浮工具条" : "折叠工具条为隐形小圆钮", sub: "低存在感模式", keywords: "折叠 展开 隐藏 collapse dock", run: () => this.toggleDockCollapsed() },
          { label: "检测功能与主程序更新", sub: "GitHub Wiki", keywords: "更新 update check", run: () => { this.refreshMarketplace({ silent: false, forcePrompt: true }); this.probeCoreUpdate({ silent: false, forceShowPrompt: true }); } }
        );

        currentItems = q ? items.filter((it) => it.label.toLowerCase().includes(q) || it.keywords.includes(q)) : items;
        if (selectedIdx >= currentItems.length) selectedIdx = 0;
        list.innerHTML = "";
        if (currentItems.length === 0) {
          list.innerHTML = `<div style="padding:16px;text-align:center;color:var(--dfmp-ink-2);font-size:12px;">未找到匹配的命令</div>`;
          return;
        }
        currentItems.forEach((it, idx) => {
          const row = document.createElement("div");
          row.className = "dfmp-cmd-row" + (idx === selectedIdx ? " selected" : "");
          row.innerHTML = `<span>${this._esc(it.label)}</span><span style="font-size:11px;color:var(--dfmp-ink-2);">${this._esc(it.sub)}</span>`;
          row.addEventListener("mouseenter", () => { selectedIdx = idx; render(); });
          row.addEventListener("click", () => { this.closeCommandPalette(); it.run(); });
          list.appendChild(row);
        });
      };

      this._renderCmdPalette = () => { selectedIdx = 0; inp.value = ""; render(); };
      inp.addEventListener("input", () => { selectedIdx = 0; render(); });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); selectedIdx = (selectedIdx + 1) % Math.max(1, currentItems.length); render(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); selectedIdx = (selectedIdx - 1 + Math.max(1, currentItems.length)) % Math.max(1, currentItems.length); render(); }
        else if (e.key === "Enter" && currentItems[selectedIdx]) { e.preventDefault(); const fn = currentItems[selectedIdx].run; this.closeCommandPalette(); fn(); }
        else if (e.key === "Escape") { e.preventDefault(); this.closeCommandPalette(); }
      });
      backdrop.addEventListener("click", (e) => { if (e.target === backdrop) this.closeCommandPalette(); });
    }

    openCommandPalette() {
      if (!this.cmdEl) return;
      this._closePopover();
      this._renderCmdPalette?.();
      this.cmdEl.classList.add("open");
      setTimeout(() => this.cmdEl.querySelector("#dfmp-cmd-input")?.focus(), 20);
    }

    closeCommandPalette() {
      if (this.cmdEl) this.cmdEl.classList.remove("open");
    }

    _switchTab(tab) {
      this.activeTab = tab || "market";
      this._hideHoverPanel();
      if (typeof this._closeMgrMenu === "function") this._closeMgrMenu();
      if (!this.modalEl) return;
      for (const b of this.modalEl.querySelectorAll(".dfmp-seg-btn")) {
        b.classList.toggle("active", b.dataset.tab === this.activeTab);
      }
      for (const p of this.modalEl.querySelectorAll(".dfmp-tab-pane")) {
        p.classList.toggle("active", p.id === `dfmp-pane-${this.activeTab}`);
      }
    }

    _makeDraggable(box, handle) {
      let dragging = false;
      let movedDist = 0;
      let startX = 0, startY = 0, origLeft = 0, origTop = 0;

      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        dragging = true;
        movedDist = 0;
        const r = box.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = r.left;
        origTop = r.top;
        handle.setPointerCapture?.(e.pointerId);
        e.preventDefault();
      });

      window.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        movedDist = Math.hypot(dx, dy);
        if (movedDist < 4) return;
        const nx = Math.max(6, Math.min(window.innerWidth - box.offsetWidth - 6, origLeft + dx));
        const ny = Math.max(6, Math.min(window.innerHeight - box.offsetHeight - 6, origTop + dy));
        box.style.right = "auto";
        box.style.left = nx + "px";
        box.style.top = ny + "px";
      });

      window.addEventListener("pointerup", () => {
        if (!dragging) return;
        dragging = false;
        // Click without dragging toggles collapsed ghost pill!
        if (movedDist < 4) {
          this.toggleDockCollapsed();
          return;
        }
        const r = box.getBoundingClientRect();
        const nearLeft = r.left <= 34;
        const nearRight = window.innerWidth - r.right <= 34;
        const vertical = nearLeft || nearRight;
        let finalLeft = Math.round(r.left);
        if (nearLeft) finalLeft = 10;
        else if (nearRight) finalLeft = Math.max(10, window.innerWidth - (vertical ? 40 : box.offsetWidth) - 10);
        box.classList.toggle("vertical", vertical);
        box.classList.toggle("snap-left", nearLeft);
        box.style.right = "auto";
        box.style.left = finalLeft + "px";
        storageSet("dock_pos_v2", { left: finalLeft, top: Math.round(r.top), vertical });
      });
    }

    _updateEngineDot() {
      if (!this.statusDotEl) return;
      const ready = this.bridge.engineReady;
      this.statusDotEl.classList.toggle("ready", ready);
      this.statusDotEl.title = ready
        ? `3D 引擎已连接 (camera=${this.bridge.cameraId || "auto"})`
        : "等待 ERP 3D 引擎加载...";
    }

    toast(msg, durationMs = 3400, tone) {
      if (!this.toastEl) return;
      const text = String(msg == null ? "" : msg);
      let kind = tone;
      if (!kind) {
        if (/未检测|暂无|失败|错误|异常|请先|最多|无法|停用|忽略/.test(text)) kind = "warn";
        else if (/已复制|已隐藏|已恢复|已安装|已更新|已升级|已启用|已切换|已重置|已清空|已置顶|成功|完成/.test(text)) kind = "ok";
        else kind = "info";
      }
      const ico = kind === "warn" ? ICONS.toastWarn : (kind === "ok" ? ICONS.toastOk : ICONS.toastInfo);
      this.toastEl.innerHTML = `<span class="dfmp-toast-ico is-${kind}">${ico}</span><span class="dfmp-toast-msg">${this._esc(text)}</span>`;
      this.toastEl.classList.remove("show");
      void this.toastEl.offsetWidth;
      this.toastEl.classList.add("show");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastEl.classList.remove("show");
      }, Math.max(1800, Number(durationMs) || 3400));
    }

    getConfiguredRegistryUrl() {
      const host = getHost();
      const saved = storageGet("registry_url", null);
      if (saved && String(saved).trim()) return normalizeRegistryUrl(saved);
      return normalizeRegistryUrl(host.defaultRegistryUrl || DEFAULT_REGISTRY_SOURCES[0]);
    }

    getConfiguredCoreBaseUrl() {
      const host = getHost();
      const saved = storageGet("core_update_base_url", null);
      if (saved && String(saved).trim()) return normalizeUpdateBaseUrl(saved);
      return normalizeUpdateBaseUrl(host.defaultCoreBaseUrl || DEFAULT_CORE_UPDATE_BASE);
    }

    getInstalledCoreVersion() {
      const host = getHost();
      if (typeof host.getInstalledCoreVersion === "function") {
        const v = host.getInstalledCoreVersion();
        if (v) return String(v);
      }
      return CORE_VERSION;
    }

    /* ===== Marketplace Fetch, Independent Install / Uninstall / Per-Plugin Update ===== */
    async _fetchTextWithMirrors(urls) {
      const host = getHost();
      let lastErr = null;
      for (const u of urls) {
        if (!u) continue;
        try {
          const text = typeof host.fetchText === "function"
            ? await host.fetchText(u)
            : await fetch(u, { cache: "no-store" }).then((r) => {
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.text();
              });
          return { ok: true, text, url: u };
        } catch (err) {
          lastErr = err;
        }
      }
      return { ok: false, message: lastErr && lastErr.message ? lastErr.message : "网络请求失败" };
    }

    async refreshMarketplace(opts) {
      const { silent = true, forcePrompt = false } = opts || {};
      this.marketLoading = true;
      this.marketError = "";
      this._renderMarketStatus();

      const customUrl = this.getConfiguredRegistryUrl();
      const candidates = [];
      if (customUrl) candidates.push(customUrl);
      for (const s of DEFAULT_REGISTRY_SOURCES) {
        if (!candidates.includes(s)) candidates.push(s);
      }

      let loaded = null;
      let usedUrl = "";
      let lastErr = "";
      for (const u of candidates) {
        const res = await this._fetchTextWithMirrors([u]);
        if (!res.ok) {
          lastErr = res.message;
          continue;
        }
        try {
          const parsed = parseRegistryPayload(res.text);
          if (parsed && Array.isArray(parsed.plugins)) {
            loaded = parsed;
            usedUrl = u;
            break;
          }
        } catch (err) {
          lastErr = "市场清单解析失败: " + (err && err.message ? err.message : err);
        }
      }

      // Offline fallback: synthesize registry from built-in offline bank if network unavailable
      if (!loaded && global.__DFM_OFFLINE_REGISTRY__) {
        loaded = global.__DFM_OFFLINE_REGISTRY__;
        usedUrl = "内置离线目录";
      }

      this.marketLoading = false;
      if (!loaded) {
        this.marketError = `无法加载插件市场：${lastErr || "请检查网络连接"}`;
        this._syncInstalledAndMarketUI();
        return { ok: false, message: this.marketError };
      }

      this.marketRegistry = loaded;
      this.marketSourceUsed = usedUrl;
      await this._maybeSeedDefaultPluginsFromMarket();
      this._computePluginUpdates();
      this._syncInstalledAndMarketUI();

      if (this.pendingPluginUpdates.length > 0) {
        this._maybeShowUpdatePrompt({ force: forcePrompt });
      } else if (!silent) {
        this.toast(`插件市场已同步（共 ${loaded.plugins.length} 个可选功能）`);
      }

      return { ok: true, registry: loaded, source: usedUrl };
    }

    _computePluginUpdates() {
      const updates = [];
      const catalog = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins))
        ? this.marketRegistry.plugins
        : [];
      for (const pm of catalog) {
        if (!pm || !pm.id) continue;
        const inst = this.installedStore[pm.id];
        if (!inst) continue; // Only check updates for plugins the user actually chose to install!
        const curVer = inst.version || (this.modules.get(pm.id)?.def?.version) || "0.0.0";
        const nextVer = pm.version || "1.0.0";
        if (compareSemver(nextVer, curVer) > 0) {
          updates.push({
            id: pm.id,
            name: pm.name || inst.name || pm.id,
            from: curVer,
            to: nextVer,
            changelog: pm.changelog || "",
            pluginMeta: pm
          });
        }
      }
      this.pendingPluginUpdates = updates;
    }

    async installOrUpdatePlugin(pluginMeta, opts) {
      const { isUpdate = false, silent = false } = opts || {};
      if (!pluginMeta || !pluginMeta.id) return { ok: false, message: "无效的插件信息" };
      const id = String(pluginMeta.id);

      const urls = [];
      if (pluginMeta.entryUrl) urls.push(pluginMeta.entryUrl);
      if (Array.isArray(pluginMeta.mirrorUrls)) {
        for (const u of pluginMeta.mirrorUrls) {
          if (u && !urls.includes(u)) urls.push(u);
        }
      }

      let code = "";
      let fetchRes = await this._fetchTextWithMirrors(urls);
      if (fetchRes.ok && fetchRes.text) {
        code = fetchRes.text;
      } else if (!isUpdate && global.__DFM_OFFLINE_PLUGIN_BANK__ && global.__DFM_OFFLINE_PLUGIN_BANK__[id]) {
        // Offline install fallback if GitHub is temporarily unreachable
        code = global.__DFM_OFFLINE_PLUGIN_BANK__[id];
      } else {
        const msg = `下载插件「${pluginMeta.name || id}」失败：${fetchRes.message || "网络错误"}`;
        this.toast(msg, 3600);
        return { ok: false, message: msg };
      }

      const prevRec = this.installedStore[id];
      const enabled = prevRec ? prevRec.enabled !== false : true;
      const rec = {
        id,
        name: pluginMeta.name || id,
        shortName: pluginMeta.shortName || pluginMeta.name || id,
        version: pluginMeta.version || "1.0.0",
        category: pluginMeta.category || "",
        description: pluginMeta.description || "",
        entryUrl: pluginMeta.entryUrl || "",
        wikiDocUrl: pluginMeta.wikiDocUrl || "",
        enabled,
        code,
        installedAt: new Date().toISOString()
      };

      // Save independently and hot-execute immediately without page reload!
      this.installedStore[id] = rec;
      const host = getHost();
      if (typeof host.saveInstalledPlugin === "function") {
        await Promise.resolve(host.saveInstalledPlugin(rec));
      } else {
        storageSet("installed_plugins_v2", this.installedStore);
      }

      await this._execPluginCode(code, `market/${id}@${rec.version}.js`);
      this._computePluginUpdates();
      this._syncInstalledAndMarketUI();
      if (!silent) {
        this.toast(
          isUpdate
            ? `已单独升级「${rec.name}」至 v${rec.version}`
            : `已安装并启用「${rec.name}」v${rec.version}`
        );
      }
      return { ok: true, record: rec };
    }

    async uninstallPlugin(id) {
      storageSet("default_plugins_seeded_v1", true);
      const rec = this.installedStore[id];
      const label = (rec && rec.name) || (this.modules.get(id)?.def?.name) || id;
      this._unmountModule(id);
      this.modules.delete(id);
      delete this.installedStore[id];
      const host = getHost();
      if (typeof host.removeInstalledPlugin === "function") {
        await Promise.resolve(host.removeInstalledPlugin(id));
      } else {
        storageSet("installed_plugins_v2", this.installedStore);
      }
      this._computePluginUpdates();
      this._syncInstalledAndMarketUI();
      this.toast(`已卸载功能「${label}」`);
    }

    async updateAllInstalledPlugins() {
      const list = this.pendingPluginUpdates.slice();
      if (list.length === 0) {
        this.toast("所有已安装功能均已是最新版本");
        return { ok: true };
      }
      let okCnt = 0;
      for (const u of list) {
        const res = await this.installOrUpdatePlugin(u.pluginMeta, { isUpdate: true });
        if (res.ok) okCnt += 1;
      }
      if (this.pendingPluginUpdates.length === 0 && !this.pendingCoreUpdate && this.updateCardEl) {
        this.updateCardEl.classList.remove("open");
      }
      this.toast(`已完成 ${okCnt}/${list.length} 个功能插件的独立升级`);
      return { ok: okCnt > 0 };
    }

    /* ===== Independent Main Platform (Core) Update Detection ===== */
    async probeCoreUpdate(opts) {
      const { baseUrl, silent = true, forceShowPrompt = false } = opts || {};
      const cleanBase = normalizeUpdateBaseUrl(baseUrl || this.getConfiguredCoreBaseUrl());
      if (!cleanBase) return { ok: false, hasUpdate: false, message: "未配置主插件更新源" };

      const host = getHost();
      let manifestRes;
      if (typeof host.probeCoreUpdate === "function") {
        manifestRes = await host.probeCoreUpdate(cleanBase);
      } else {
        const r = await this._fetchTextWithMirrors([`${cleanBase}/manifest.json`]);
        manifestRes = r.ok ? { ok: true, manifest: JSON.parse(r.text), resolvedBaseUrl: cleanBase } : r;
      }

      if (!manifestRes || !manifestRes.ok || !manifestRes.manifest) {
        return { ok: false, hasUpdate: false, message: (manifestRes && manifestRes.message) || "无法读取主插件清单" };
      }

      const m = manifestRes.manifest;
      const localVersion = this.getInstalledCoreVersion();
      const remoteVersion = String((m.core && m.core.version) || m.platformVersion || localVersion);
      const hasUpdate = compareSemver(remoteVersion, localVersion) > 0;

      this.pendingCoreUpdate = hasUpdate
        ? {
            localVersion,
            remoteVersion,
            changelog: m.changelog || "",
            updatedAt: m.updatedAt || "",
            resolvedBaseUrl: manifestRes.resolvedBaseUrl || cleanBase,
            manifest: m
          }
        : null;

      this._syncInstalledAndMarketUI();
      if (hasUpdate && (forceShowPrompt || !(this.modalEl && this.modalEl.classList.contains("open")))) {
        this._maybeShowUpdatePrompt({ force: forceShowPrompt });
      } else if (!hasUpdate && !silent) {
        this.toast(`主插件已是最新版本 v${localVersion}`);
      }
      return { ok: true, hasUpdate, localVersion, remoteVersion };
    }

    async applyCoreUpdate() {
      const cu = this.pendingCoreUpdate;
      if (!cu) {
        this.toast("当前主插件已是最新版本");
        return { ok: false, message: "无可用主插件更新" };
      }
      const host = getHost();
      if (typeof host.applyCoreUpdate !== "function") {
        this.toast("请通过油猴或扩展面板更新主插件至 v" + cu.remoteVersion, 4000);
        return { ok: false, message: "当前运行模式需在油猴/扩展商店更新主插件外壳" };
      }
      const res = await host.applyCoreUpdate(cu.resolvedBaseUrl, cu.manifest);
      if (res && res.ok) {
        this.pendingCoreUpdate = null;
        this._coreUpdateNeedsReload = true;
        this._coreUpdatedVersion = cu.remoteVersion;
        this._syncInstalledAndMarketUI();
        if (this.updateCardEl && this.pendingPluginUpdates.length === 0) {
          this.updateCardEl.classList.remove("open");
        }
        this.toast(`主插件已下载 v${cu.remoteVersion}，请按 F5 刷新页面生效（已装功能不受影响）`, 5200, "ok");
        return res;
      }
      this.toast("主插件更新失败：" + ((res && res.message) || "未知错误"), 3600);
      return res || { ok: false };
    }

    /* ===== Non-Blocking Update Confirmation Prompt ===== */
    _getUpdateSignature() {
      const parts = [];
      for (const u of this.pendingPluginUpdates) parts.push(`p:${u.id}@${u.to}`);
      if (this.pendingCoreUpdate) parts.push(`c:${this.pendingCoreUpdate.remoteVersion}`);
      return parts.sort().join("|");
    }

    _maybeShowUpdatePrompt(opts) {
      const { force = false } = opts || {};
      const sig = this._getUpdateSignature();
      if (!sig || !this.updateCardEl) return;
      if (!force && storageGet("ignored_update_sig", "") === sig) return;

      const hasPluginUpd = this.pendingPluginUpdates.length > 0;
      const hasCoreUpd = Boolean(this.pendingCoreUpdate);

      const headingEl = this.updateCardEl.querySelector("#dfmp-uc-heading");
      const verEl = this.updateCardEl.querySelector("#dfmp-uc-ver");
      const logEl = this.updateCardEl.querySelector("#dfmp-uc-changelog");
      const btnApply = this.updateCardEl.querySelector("#dfmp-uc-apply");

      const lines = [];
      if (hasPluginUpd && hasCoreUpd) {
        headingEl.textContent = "发现插件与主程序更新";
        verEl.textContent = `${this.pendingPluginUpdates.length} 功能 + 主程序`;
      } else if (hasPluginUpd) {
        headingEl.textContent = "已装功能有新版本";
        verEl.textContent = `${this.pendingPluginUpdates.length} 个功能可单独升级`;
      } else {
        headingEl.textContent = "主插件平台有新版本";
        verEl.textContent = `Core v${this.pendingCoreUpdate.localVersion} → v${this.pendingCoreUpdate.remoteVersion}`;
      }

      for (const u of this.pendingPluginUpdates) {
        lines.push(
          `<div class="dfmp-uc-change-item"><span class="dfmp-uc-badge-upd">功能</span><span><b>${this._esc(u.name)}</b> v${this._esc(u.from)} → v${this._esc(u.to)}${u.changelog ? " · " + this._esc(u.changelog) : ""}</span></div>`
        );
      }
      if (hasCoreUpd) {
        const cu = this.pendingCoreUpdate;
        lines.push(
          `<div class="dfmp-uc-change-item"><span class="dfmp-uc-badge-add">主插件</span><span>平台核心 v${this._esc(cu.localVersion)} → v${this._esc(cu.remoteVersion)}${cu.changelog ? " · " + this._esc(cu.changelog) : ""}</span></div>`
        );
      }

      logEl.innerHTML = lines.join("");
      btnApply.disabled = false;
      btnApply.textContent = hasPluginUpd && !hasCoreUpd ? "单独更新功能" : "立即更新";
      this.updateCardEl.classList.add("open");
    }

    async _applyPromptUpdates() {
      const btn = this.updateCardEl ? this.updateCardEl.querySelector("#dfmp-uc-apply") : null;
      if (btn) { btn.disabled = true; btn.textContent = "更新中..."; }
      try {
        if (this.pendingPluginUpdates.length > 0) {
          await this.updateAllInstalledPlugins();
        }
        if (this.pendingCoreUpdate) {
          await this.applyCoreUpdate();
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "立即更新"; }
      }
    }

    _scheduleAutoChecks() {
      if (this._autoCheckScheduled) return;
      this._autoCheckScheduled = true;
      setTimeout(async () => {
        await this.refreshMarketplace({ silent: true, forcePrompt: false }).catch(() => {});
        await this.probeCoreUpdate({ silent: true, forceShowPrompt: false }).catch(() => {});
      }, 1500);
    }

    /* ===== Manager & Marketplace UI Rendering ===== */
    openManager(initialTab) {
      if (!this.modalEl) return;
      const host = getHost();
      this.modalEl.querySelector("#dfmp-mgr-mode").textContent =
        `${host.modeLabel || host.mode || "Platform"} · Core v${CORE_VERSION}`;

      const engState = this.modalEl.querySelector("#dfmp-mgr-engine-state");
      engState.innerHTML = this.bridge.engineReady
        ? `${ICONS.dotOn}<span>引擎已连接 (${this._esc(this.bridge.cameraId || "default")})</span>`
        : `${ICONS.dotOff}<span>等待 3D 画布初始化</span>`;
      engState.style.color = this.bridge.engineReady ? "var(--dfmp-ok)" : "var(--dfmp-warn)";

      this.modalEl.querySelector("#dfmp-inp-registry-url").value = this.getConfiguredRegistryUrl();
      this.modalEl.querySelector("#dfmp-inp-core-url").value = this.getConfiguredCoreBaseUrl();

      const tabToOpen = initialTab || (Object.keys(this.installedStore).length === 0 ? "market" : this.activeTab);
      this._switchTab(tabToOpen);
      this._syncInstalledAndMarketUI();
      this.modalEl.classList.add("open");

      if (!this.marketRegistry && !this.marketLoading) {
        this.refreshMarketplace({ silent: true });
      }
    }

    closeManager() {
      this._hideHoverPanel();
      if (typeof this._closeMgrMenu === "function") this._closeMgrMenu();
      if (this.modalEl) this.modalEl.classList.remove("open");
    }

    openPluginDetail(pluginId) {
      if (!pluginId) return;
      this.selectedDetailPluginId = String(pluginId);
      if (this.modalEl && !this.modalEl.classList.contains("open")) {
        this.openManager("market");
      } else {
        this._switchTab("market");
      }
      this._renderDetailView();
    }

    closePluginDetail() {
      this.selectedDetailPluginId = null;
      this._hideHoverPanel();
      this._renderMarketList();
    }

    _syncInstalledAndMarketUI() {
      const hasAnyUpdate = this.pendingPluginUpdates.length > 0 || Boolean(this.pendingCoreUpdate);
      if (this.updateDotEl) {
        this.updateDotEl.classList.toggle("show", hasAnyUpdate);
      }
      this._refreshDockModuleVisibility();
      this._updateDockEngagedState();
      if (!this.modalEl) return;

      const marketCount = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins))
        ? this.marketRegistry.plugins.length
        : 0;
      const instCount = Object.keys(this.installedStore).length;

      this.modalEl.querySelector("#dfmp-tab-cnt-market").textContent = String(marketCount);
      const instBadge = this.modalEl.querySelector("#dfmp-tab-cnt-installed");
      instBadge.textContent = this.pendingPluginUpdates.length > 0
        ? `${instCount} · ${this.pendingPluginUpdates.length}新`
        : String(instCount);
      instBadge.classList.toggle("warn", this.pendingPluginUpdates.length > 0);

      const coreBadge = this.modalEl.querySelector("#dfmp-tab-cnt-core");
      if (coreBadge) coreBadge.classList.toggle("show", Boolean(this.pendingCoreUpdate));

      // Update banners inside modal
      const instBanner = this.modalEl.querySelector("#dfmp-installed-update-banner");
      instBanner.classList.toggle("show", this.pendingPluginUpdates.length > 0);
      if (this.pendingPluginUpdates.length > 0) {
        const names = this.pendingPluginUpdates.map((u) => `${u.name} (${u.from}→${u.to})`).join("、");
        this.modalEl.querySelector("#dfmp-installed-update-text").textContent = `可单独升级：${names}`;
      }

      const coreBanner = this.modalEl.querySelector("#dfmp-core-update-banner");
      coreBanner.classList.toggle("show", Boolean(this.pendingCoreUpdate));
      if (this.pendingCoreUpdate) {
        this.modalEl.querySelector("#dfmp-core-update-text").textContent =
          `主插件核心发现新版本 v${this.pendingCoreUpdate.localVersion} → v${this.pendingCoreUpdate.remoteVersion}`;
      }
      this._syncCoreActionButton();

      const footInfo = this.mgrMenuEl ? this.mgrMenuEl.querySelector("#dfmp-mgr-foot-info") : null;
      if (footInfo) footInfo.textContent = `Core v${CORE_VERSION} · 已装 ${instCount}/${marketCount}`;

      this._renderMarketStatus();
      this._renderMarketCategories();
      this._renderMarketList();
      if (this.selectedDetailPluginId) this._renderDetailView();
      this._renderInstalledList();
    }

    _syncCoreActionButton() {
      if (!this.modalEl) return;
      const btn = this.modalEl.querySelector("#dfmp-btn-probe-core");
      if (!btn || btn.disabled) return;
      if (this._coreUpdateNeedsReload) {
        btn.textContent = "刷新生效 (F5)";
        btn.className = "dfmp-btn primary";
      } else if (this.pendingCoreUpdate) {
        btn.textContent = `立即更新 v${this.pendingCoreUpdate.remoteVersion}`;
        btn.className = "dfmp-btn primary";
      } else {
        btn.textContent = "检测主插件更新";
        btn.className = "dfmp-btn";
      }
    }

    _renderMarketStatus() {
      if (!this.mgrMenuEl) return;
      const el = this.mgrMenuEl.querySelector("#dfmp-market-status");
      if (!el) return;
      if (this.marketLoading) {
        el.textContent = "同步市场目录中...";
        el.className = "dfmp-menu-meta";
      } else if (this.marketError) {
        el.textContent = this.marketError;
        el.className = "dfmp-menu-meta err";
      } else if (this.marketRegistry) {
        const srcLabel = /10\.36\.9\.11|Erp-Plugin/i.test(this.marketSourceUsed)
          ? "内网 Gitea"
          : (this.marketSourceUsed.includes("/wiki/")
              ? "GitHub Wiki"
              : (this.marketSourceUsed.includes("jsdelivr") ? "jsDelivr 镜像" : this.marketSourceUsed));
        el.textContent = `${srcLabel} · ${this.marketRegistry.updatedAt || "-"}`;
        el.className = "dfmp-menu-meta ok";
      }
    }

    _renderMarketCategories() {
      if (!this.modalEl) return;
      const wrap = this.modalEl.querySelector("#dfmp-cat-pills");
      const plugins = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins)) ? this.marketRegistry.plugins : [];
      const cats = ["全部"];
      for (const p of plugins) {
        if (p && p.category && !cats.includes(p.category)) cats.push(p.category);
      }
      if (!cats.includes(this.marketCategory)) this.marketCategory = "全部";
      wrap.innerHTML = "";
      for (const c of cats) {
        const b = document.createElement("button");
        b.className = "dfmp-cat-pill" + (c === this.marketCategory ? " active" : "");
        b.textContent = c;
        b.addEventListener("click", () => {
          this.marketCategory = c;
          this._renderMarketCategories();
          this._renderMarketList();
        });
        wrap.appendChild(b);
      }
    }

    _getMergedPluginMeta(pluginMeta) {
      if (!pluginMeta || !pluginMeta.id) return pluginMeta;
      const modEntry = this.modules.get(pluginMeta.id);
      const def = modEntry && modEntry.def ? modEntry.def : null;
      const inst = this.installedStore[pluginMeta.id];
      const mergedPedestal = {
        ...(pluginMeta.pedestal || {}),
        ...(def && def.pedestal ? def.pedestal : {})
      };
      if (modEntry && modEntry.instance && typeof modEntry.instance.renderPedestal === "function") {
        mergedPedestal.renderPedestal = modEntry.instance.renderPedestal;
      }
      return {
        ...pluginMeta,
        icon: (def && def.icon) || pluginMeta.icon || ICONS.defaultPlugin,
        highlights: (pluginMeta.highlights && pluginMeta.highlights.length) ? pluginMeta.highlights : (def && def.highlights) || [],
        usage: (pluginMeta.usage && pluginMeta.usage.length) ? pluginMeta.usage : (def && def.usage) || [],
        pedestal: mergedPedestal,
        _installedRec: inst || null,
        _modEntry: modEntry || null
      };
    }

    _buildTrophyPedestalSlot(rawMeta, opts) {
      const { mode = "wall", index = 1 } = opts || {};
      const p = this._getMergedPluginMeta(rawMeta);
      const inst = p._installedRec;
      const hasUpd = Boolean(inst && compareSemver(p.version || "1.0.0", inst.version || "0.0.0") > 0);
      const ped = resolvePedestalConfig(p.pedestal, this._glassTheme);
      const iconSvg = sanitizeSvgMarkup(p.icon);
      const slabThickness = Math.max(14, Math.min(30, Math.round(ped.thickness * 0.48)));
      const serialLine = `${String(index).padStart(2, "0")} / ${(ped.plaqueText || p.category || "PLUGIN").toUpperCase()}`;
      const metaLine = `v${p.version || "1.0.0"}${p.shortcut ? ` · Key ${p.shortcut}` : ""}`;

      const slot = document.createElement("div");
      slot.className = "dfmp-trophy-slot";
      slot.tabIndex = mode === "wall" ? 0 : -1;
      slot.dataset.pluginId = p.id;
      slot.style.setProperty("--ped-depth", `${ped.depth}px`);
      slot.style.setProperty("--ped-thickness", `${slabThickness}px`);
      slot.style.setProperty("--ped-top", ped.topColor);
      slot.style.setProperty("--ped-front", ped.frontColor);
      slot.style.setProperty("--ped-side", ped.sideColor);
      slot.style.setProperty("--ped-border", ped.borderColor);
      slot.style.setProperty("--ped-accent", ped.accentColor);
      slot.style.setProperty("--ped-glow", ped.glowColor);
      slot.style.setProperty("--ped-ink", ped.textColor);

      const dotHtml = hasUpd
        ? `<span class="dfmp-ped-dot upd" title="有新版本可升级"></span>`
        : (inst ? `<span class="dfmp-ped-dot" title="已安装"></span>` : "");

      slot.innerHTML = `
        <div class="dfmp-trophy-spotlight"></div>
        <div class="dfmp-trophy-hero">
          <div class="dfmp-trophy-emblem">${iconSvg}</div>
          <div class="dfmp-trophy-contact-shadow"></div>
        </div>
        <div class="dfmp-ped-scene">
          <div class="dfmp-ped-wall-shadow"></div>
          <div class="dfmp-ped-box pat-${this._esc(ped.pattern)}">
            <div class="dfmp-ped-face dfmp-ped-top"></div>
            <div class="dfmp-ped-face dfmp-ped-front"></div>
            <div class="dfmp-ped-face dfmp-ped-left"></div>
            <div class="dfmp-ped-face dfmp-ped-right"></div>
            <div class="dfmp-ped-face dfmp-ped-bottom"></div>
          </div>
        </div>
        <div class="dfmp-ped-caption">
          ${dotHtml}
          <span class="dfmp-ped-name">${this._esc(p.name || p.id)}</span>
        </div>
      `;

      // Invoke optional plugin-defined runtime pedestal customization hook!
      if (typeof ped.renderPedestal === "function") {
        try {
          const faces = {
            slot,
            stage: slot.querySelector(".dfmp-ped-scene"),
            box: slot.querySelector(".dfmp-ped-box"),
            top: slot.querySelector(".dfmp-ped-top"),
            front: slot.querySelector(".dfmp-ped-front"),
            left: slot.querySelector(".dfmp-ped-left"),
            right: slot.querySelector(".dfmp-ped-right"),
            hero: slot.querySelector(".dfmp-trophy-hero")
          };
          ped.renderPedestal(faces, {
            mode,
            theme: this._glassTheme,
            installed: Boolean(inst),
            hasUpdate: hasUpd,
            pluginId: p.id,
            version: p.version || "1.0.0"
          });
        } catch (err) {
          console.warn(`[DFMP] renderPedestal hook error (${p.id}):`, err);
        }
      }

      // Subtle interactive 3D tilt when moving cursor across the pedestal!
      const boxEl = slot.querySelector(".dfmp-ped-box");
      slot.addEventListener("mousemove", (e) => {
        const r = slot.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
        const rotY = (nx * (mode === "detail" ? 12 : 8)).toFixed(1);
        const rotX = (-21 - ny * 4).toFixed(1);
        boxEl.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(10px)`;
      });
      slot.addEventListener("mouseleave", () => {
        boxEl.style.transform = "";
      });

      if (mode === "wall") {
        slot.addEventListener("mouseenter", () => this._showHoverPanel(p, slot));
        slot.addEventListener("mouseleave", () => this._hideHoverPanel());
        slot.addEventListener("focus", () => this._showHoverPanel(p, slot));
        slot.addEventListener("blur", () => this._hideHoverPanel());
        slot.addEventListener("click", () => {
          this._hideHoverPanel();
          this.openPluginDetail(p.id);
        });
        slot.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this._hideHoverPanel();
            this.openPluginDetail(p.id);
          }
        });
      }

      return slot;
    }

    _showHoverPanel(p, slotEl) {
      if (!this.hoverPanelEl || !slotEl) return;
      const inst = p._installedRec;
      const hasUpd = Boolean(inst && compareSemver(p.version || "1.0.0", inst.version || "0.0.0") > 0);
      const ped = resolvePedestalConfig(p.pedestal, this._glassTheme);
      const iconSvg = sanitizeSvgMarkup(p.icon);
      const highlightsHtml = (p.highlights || []).slice(0, 3).map((h) =>
        `<li>${ICONS.check}<span>${this._esc(h)}</span></li>`
      ).join("");
      const tagsHtml = (p.tags || []).slice(0, 5).map((t) =>
        `<span class="dfmp-mc-tag">${this._esc(t)}</span>`
      ).join("");
      const statusTxt = hasUpd
        ? `可升级 v${inst.version} → v${p.version}`
        : (inst ? `已安装 v${inst.version}` : "未安装 · 点击进入详情安装");

      this.hoverPanelEl.innerHTML = `
        <div class="dfmp-hp-head">
          <span class="dfmp-hp-ico">${iconSvg}</span>
          <div style="min-width:0;flex:1;">
            <div class="dfmp-hp-title">${this._esc(p.name || p.id)}</div>
            <div class="dfmp-hp-meta">
              <span>v${this._esc(p.version || "1.0.0")}</span>
              ${p.category ? `<span>· ${this._esc(p.category)}</span>` : ""}
              ${p.shortcut ? `<span>· 快捷键 ${this._esc(p.shortcut)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="dfmp-hp-desc">${this._esc(p.description || "")}</div>
        ${highlightsHtml ? `<ul class="dfmp-hp-list">${highlightsHtml}</ul>` : ""}
        ${tagsHtml ? `<div class="dfmp-mc-tags">${tagsHtml}</div>` : ""}
        <div class="dfmp-hp-foot">
          <span style="color:var(--dfmp-ink-2);font-weight:500;">${this._esc(statusTxt)}</span>
          <span style="display:inline-flex;align-items:center;gap:3px;"><span>查看详情页</span>${ICONS.arrowRight}</span>
        </div>
      `;

      // Measure & clamp cleanly inside viewport (prefer right side, fallback left/top)
      this.hoverPanelEl.classList.add("open");
      const sr = slotEl.getBoundingClientRect();
      const pr = this.hoverPanelEl.getBoundingClientRect();
      const pad = 12;
      let left = sr.right + 12;
      if (left + pr.width > window.innerWidth - pad) {
        left = sr.left - pr.width - 12;
      }
      if (left < pad) {
        left = Math.max(pad, Math.min(window.innerWidth - pr.width - pad, sr.left + (sr.width - pr.width) / 2));
      }
      let top = sr.top + (sr.height - pr.height) / 2;
      top = Math.max(pad, Math.min(window.innerHeight - pr.height - pad, top));
      this.hoverPanelEl.style.left = `${Math.round(left)}px`;
      this.hoverPanelEl.style.top = `${Math.round(top)}px`;
    }

    _hideHoverPanel() {
      if (this.hoverPanelEl) this.hoverPanelEl.classList.remove("open");
    }

    _renderMarketList() {
      if (!this.modalEl) return;
      const wallView = this.modalEl.querySelector("#dfmp-market-wall-view");
      const detailView = this.modalEl.querySelector("#dfmp-market-detail-view");
      if (this.selectedDetailPluginId) {
        if (wallView) wallView.style.display = "none";
        if (detailView) detailView.classList.add("open");
        return;
      }
      if (wallView) wallView.style.display = "flex";
      if (detailView) detailView.classList.remove("open");

      const listEl = this.modalEl.querySelector("#dfmp-market-list");
      const plugins = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins)) ? this.marketRegistry.plugins : [];
      const q = this.marketSearch;

      const filtered = plugins.filter((p) => {
        if (!p || !p.id) return false;
        if (this.marketCategory !== "全部" && p.category !== this.marketCategory) return false;
        if (!q) return true;
        const hay = `${p.id} ${p.name || ""} ${p.description || ""} ${(p.tags || []).join(" ")}`.toLowerCase();
        return hay.includes(q);
      });

      listEl.innerHTML = "";
      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="dfmp-empty-state" style="grid-column:1 / -1;">${this.marketLoading ? "正在布置奖杯展示墙..." : "暂无匹配的功能插件"}</div>`;
        return;
      }

      filtered.forEach((p, idx) => {
        const slotEl = this._buildTrophyPedestalSlot(p, { mode: "wall", index: idx + 1 });
        listEl.appendChild(slotEl);
      });
    }

    _renderDetailView() {
      if (!this.modalEl || !this.selectedDetailPluginId) return;
      const wallView = this.modalEl.querySelector("#dfmp-market-wall-view");
      const detailView = this.modalEl.querySelector("#dfmp-market-detail-view");
      const plugins = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins)) ? this.marketRegistry.plugins : [];
      const raw = plugins.find((x) => x && x.id === this.selectedDetailPluginId)
        || this.installedStore[this.selectedDetailPluginId];
      if (!raw) {
        this.selectedDetailPluginId = null;
        this._renderMarketList();
        return;
      }

      if (wallView) wallView.style.display = "none";
      detailView.classList.add("open");

      const p = this._getMergedPluginMeta(raw);
      const inst = p._installedRec;
      const hasUpd = Boolean(inst && compareSemver(p.version || "1.0.0", inst.version || "0.0.0") > 0);
      const ped = resolvePedestalConfig(p.pedestal, this._glassTheme);
      const isPinned = inst ? this._isModulePinned(p.id) : false;

      let actionBtns = "";
      if (!inst) {
        actionBtns = `<button class="dfmp-btn primary dfmp-det-install">立即安装到工作台</button>`;
      } else if (hasUpd) {
        actionBtns =
          `<button class="dfmp-btn warn dfmp-det-upgrade">单独升级至 v${this._esc(p.version)}</button>` +
          `<button class="dfmp-btn danger-outline dfmp-det-uninstall">卸载</button>`;
      } else {
        actionBtns =
          `<button class="dfmp-btn installed" disabled>${ICONS.check}<span>已安装 v${this._esc(inst.version || p.version)}</span></button>` +
          `<button class="dfmp-btn dfmp-det-pin">${isPinned ? ICONS.pinFill : ICONS.pin}<span>${isPinned ? "已置顶" : "置顶快捷条"}</span></button>` +
          `<button class="dfmp-btn danger-outline dfmp-det-uninstall">卸载</button>`;
      }

      const highlightsHtml = (p.highlights && p.highlights.length)
        ? p.highlights.map((h) => `<li>${ICONS.check}<span>${this._esc(h)}</span></li>`).join("")
        : `<li>${ICONS.check}<span>${this._esc(p.description || "开箱即用的 SMT DFM 独立增强插件")}</span></li>`;

      const usageHtml = (p.usage && p.usage.length)
        ? p.usage.map((u) => `<li>${ICONS.arrowRight}<span>${this._esc(u)}</span></li>`).join("")
        : `<li>${ICONS.arrowRight}<span>安装后从右侧悬浮条图标或 Alt+K 命令面板启用</span></li>`;

      const tagsHtml = (p.tags || []).map((t) => `<span class="dfmp-mc-tag">${this._esc(t)}</span>`).join("");
      const docLink = p.wikiDocUrl
        ? `<a class="dfmp-wiki-link" href="${this._esc(p.wikiDocUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.book}<span>Wiki 完整文档</span>${ICONS.ext}</a>`
        : "";

      detailView.innerHTML = `
        <div class="dfmp-detail-topbar">
          <button class="dfmp-btn" id="dfmp-det-back">${ICONS.arrowLeft}<span>返回奖杯展示墙</span></button>
          <div style="display:inline-flex;align-items:center;gap:10px;">
            ${docLink}
          </div>
        </div>

        <div class="dfmp-detail-hero">
          <div class="dfmp-detail-stage" id="dfmp-det-stage"></div>
          <div class="dfmp-detail-info">
            <div class="dfmp-detail-title-row">
              <span class="dfmp-detail-title">${this._esc(p.name || p.id)}</span>
              <span class="dfmp-tag">v${this._esc(p.version || "1.0.0")}</span>
              ${p.category ? `<span class="dfmp-mc-cat">${this._esc(p.category)}</span>` : ""}
              ${p.shortcut ? `<span class="dfmp-tag" style="font-family:var(--dfmp-mono);">快捷键 ${this._esc(p.shortcut)}</span>` : ""}
            </div>
            <div class="dfmp-detail-desc">${this._esc(p.description || "")}</div>
            <div class="dfmp-detail-meta-row">
              <span>作者：${this._esc(p.author || "SMT DFM Team")}</span>
              <span>更新日期：${this._esc(p.updatedAt || "-")}</span>
              <span>最低平台版本：Core v${this._esc(p.minCoreVersion || "2.0.0")}</span>
            </div>
            ${tagsHtml ? `<div class="dfmp-mc-tags">${tagsHtml}</div>` : ""}
            <div class="dfmp-detail-actions">${actionBtns}</div>
          </div>
        </div>

        ${p.changelog ? `<div class="dfmp-mc-changelog">版本说明：${this._esc(p.changelog)}</div>` : ""}

        <div class="dfmp-detail-grid">
          <div class="dfmp-detail-card">
            <div class="dfmp-detail-card-title">${ICONS.layers}<span>核心特性</span></div>
            <ul class="dfmp-detail-bullets">${highlightsHtml}</ul>
          </div>
          <div class="dfmp-detail-card">
            <div class="dfmp-detail-card-title">${ICONS.guide}<span>使用方式</span></div>
            <ul class="dfmp-detail-bullets">${usageHtml}</ul>
          </div>
          <div class="dfmp-detail-card" style="grid-column: 1 / -1;">
            <div class="dfmp-detail-card-title">${ICONS.code}<span>3D 奖杯底座与 SDK 规格（可供其他开发者参考）</span></div>
            <div class="dfmp-spec-kv">
              <span>插件 ID / 协议：</span><b>${this._esc(p.id)} · DFMPluginSDK v${SDK_VERSION}</b>
              <span>底座材质预设：</span><b>${this._esc(ped.preset)} · 纹理 ${this._esc(ped.pattern)}</b>
              <span>长方体几何：</span><b>伸出深度 ${ped.depth}px × 正面厚度 ${ped.thickness}px${ped.plaqueText ? ` · 铭牌 "${this._esc(ped.plaqueText)}"` : ""}</b>
            </div>
          </div>
        </div>
      `;

      // Mount interactive 3D trophy pedestal inside hero stage
      const stageEl = detailView.querySelector("#dfmp-det-stage");
      stageEl.appendChild(this._buildTrophyPedestalSlot(p, { mode: "detail" }));

      detailView.querySelector("#dfmp-det-back").addEventListener("click", () => this.closePluginDetail());
      const btnInst = detailView.querySelector(".dfmp-det-install");
      if (btnInst) {
        btnInst.addEventListener("click", async () => {
          btnInst.disabled = true;
          btnInst.textContent = "安装中...";
          await this.installOrUpdatePlugin(raw, { isUpdate: false });
          this._renderDetailView();
        });
      }
      const btnUpg = detailView.querySelector(".dfmp-det-upgrade");
      if (btnUpg) {
        btnUpg.addEventListener("click", async () => {
          btnUpg.disabled = true;
          btnUpg.textContent = "升级中...";
          await this.installOrUpdatePlugin(raw, { isUpdate: true });
          this._renderDetailView();
        });
      }
      const btnPin = detailView.querySelector(".dfmp-det-pin");
      if (btnPin) {
        btnPin.addEventListener("click", () => {
          this.togglePinModule(p.id);
          this._renderDetailView();
        });
      }
      const btnDel = detailView.querySelector(".dfmp-det-uninstall");
      if (btnDel) {
        btnDel.addEventListener("click", async () => {
          await this.uninstallPlugin(p.id);
          this._renderDetailView();
        });
      }
    }

    _renderInstalledList() {
      if (!this.modalEl) return;
      const listEl = this.modalEl.querySelector("#dfmp-installed-list");
      const recs = Object.values(this.installedStore);
      listEl.innerHTML = "";

      if (recs.length === 0) {
        listEl.innerHTML = `
          <div class="dfmp-empty-state">
            尚未安装任何功能插件。<br/>
            请切换到 <b>「插件市场」</b> 自由勾选你需要的工具！
          </div>
        `;
        return;
      }

      for (const rec of recs) {
        const modEntry = this.modules.get(rec.id);
        const updInfo = this.pendingPluginUpdates.find((u) => u.id === rec.id);
        const row = document.createElement("div");
        row.className = "dfmp-module-item";
        const sc = modEntry && modEntry.def && modEntry.def.shortcut
          ? `<span class="dfmp-tag" style="font-family:var(--dfmp-mono);">${this._esc(modEntry.def.shortcut)}</span>`
          : "";
        const isPinned = this._isModulePinned(rec.id);
        row.innerHTML = `
          <div style="min-width:0;flex:1;">
            <div class="dfmp-module-name">
              <span class="dfmp-inst-open-det" style="cursor:pointer;" title="点击查看插件详情页">${this._esc(rec.name || rec.id)}</span>
              <span class="dfmp-module-ver">v${this._esc(rec.version || "1.0.0")}</span>
              ${sc}
              ${updInfo ? `<span class="dfmp-uc-badge-upd">可升级 v${this._esc(updInfo.to)}</span>` : ""}
            </div>
            <div class="dfmp-module-desc">${this._esc(rec.description || (modEntry && modEntry.def && modEntry.def.description) || "")}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex:0 0 auto;">
            <button class="dfmp-pin-btn ${isPinned ? "pinned" : ""}" title="${isPinned ? "取消置顶（移入⋯更多抽屉）" : "置顶到快捷工具条（最多 4 个）"}">${isPinned ? ICONS.pinFill : ICONS.pin}</button>
            ${updInfo ? `<button class="dfmp-btn warn dfmp-inst-upg" style="height:26px;font-size:11.5px;">单独升级</button>` : ""}
            <button class="dfmp-btn danger-outline dfmp-inst-del" style="height:26px;font-size:11.5px;">卸载</button>
            <label class="dfmp-switch" title="启用或临时停用此功能">
              <input type="checkbox" ${rec.enabled !== false ? "checked" : ""} />
              <span class="dfmp-switch-slider"></span>
            </label>
          </div>
        `;
        row.querySelector(".dfmp-inst-open-det").addEventListener("click", () => {
          this.openPluginDetail(rec.id);
        });
        row.querySelector(".dfmp-pin-btn").addEventListener("click", () => {
          this.togglePinModule(rec.id);
        });
        const btnUpg = row.querySelector(".dfmp-inst-upg");
        if (btnUpg && updInfo) {
          btnUpg.addEventListener("click", async () => {
            btnUpg.disabled = true;
            btnUpg.textContent = "升级中...";
            await this.installOrUpdatePlugin(updInfo.pluginMeta, { isUpdate: true });
          });
        }
        row.querySelector(".dfmp-inst-del").addEventListener("click", async () => {
          await this.uninstallPlugin(rec.id);
        });
        row.querySelector("input").addEventListener("change", (e) => {
          this.setModuleEnabled(rec.id, e.target.checked);
        });
        listEl.appendChild(row);
      }
    }

    _esc(str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    /* ===== Unified Plugin Authoring SDK (v1) & Lifecycle ===== */
    definePlugin(spec) {
      if (!spec || typeof spec !== "object") {
        console.error("[DFMP SDK] definePlugin(spec) expects an object.");
        return false;
      }
      const id = String(spec.id || "").trim();
      if (!id || !/^[a-z0-9][a-z0-9-_]{1,38}$/.test(id)) {
        console.error("[DFMP SDK] Invalid plugin id (must be lowercase kebab-case):", spec.id);
        return false;
      }
      if (typeof spec.mount !== "function") {
        console.error(`[DFMP SDK] Plugin "${id}" must implement mount(ctx).`);
        return false;
      }
      if (spec.icon && !/^<svg[\s>]/i.test(String(spec.icon).trim())) {
        console.warn(`[DFMP SDK] Plugin "${id}" icon should be inline <svg> (zero Emoji policy). Falling back to default SVG.`);
      }
      const normalized = {
        apiVersion: Number(spec.apiVersion) || 1,
        ...spec,
        id,
        name: String(spec.name || id),
        shortName: String(spec.shortName || spec.name || id),
        version: String(spec.version || "1.0.0"),
        icon: sanitizeSvgMarkup(spec.icon),
        pedestal: spec.pedestal && typeof spec.pedestal === "object" ? { ...spec.pedestal } : {}
      };
      this.registerModule(normalized);
      return true;
    }

    registerModule(def) {
      if (!def || !def.id || typeof def.mount !== "function") {
        console.warn("[DFMP] Invalid module definition:", def);
        return;
      }
      const id = String(def.id);
      if (this.modules.has(id)) {
        this._unmountModule(id);
      }

      const instRec = this.installedStore[id];
      const enabled = instRec ? instRec.enabled !== false : (def.defaultEnabled !== false);
      const rec = {
        def,
        enabled,
        instance: null,
        btnEl: null,
        badgeEl: null,
        disposers: []
      };
      this.modules.set(id, rec);

      if (this._uiReady) {
        this._mountModuleIfEnabled(id);
        this._syncInstalledAndMarketUI();
      }
    }

    _mountAllRegisteredModules() {
      for (const id of this.modules.keys()) {
        this._mountModuleIfEnabled(id);
      }
    }

    _isModulePinned(id) {
      if (Array.isArray(this._pinnedIds)) {
        return this._pinnedIds.includes(id);
      }
      // Default: auto-pin up to first MAX_PINNED_SLOTS enabled modules
      const enabledIds = Array.from(this.modules.entries()).filter(([, r]) => r.enabled).map(([k]) => k);
      const idx = enabledIds.indexOf(id);
      return idx >= 0 && idx < MAX_PINNED_SLOTS;
    }

    togglePinModule(id) {
      const enabledIds = Array.from(this.modules.entries()).filter(([, r]) => r.enabled).map(([k]) => k);
      let pinned = Array.isArray(this._pinnedIds)
        ? this._pinnedIds.filter((x) => this.modules.has(x))
        : enabledIds.slice(0, MAX_PINNED_SLOTS);
      if (pinned.includes(id)) {
        pinned = pinned.filter((x) => x !== id);
        this.toast("已取消置顶（仍可在 ⋯ 抽屉或 Alt+K 中快速打开）");
      } else {
        if (pinned.length >= MAX_PINNED_SLOTS) {
          this.toast(`快捷条最多置顶 ${MAX_PINNED_SLOTS} 个常用图标以保持精简，请先取消一个`);
          return;
        }
        pinned.push(id);
        this.toast("已置顶到快捷工具条");
      }
      this._pinnedIds = pinned;
      storageSet("pinned_modules", pinned);
      this._refreshDockModuleVisibility();
      this._renderInstalledList();
    }

    _refreshDockModuleVisibility() {
      if (!this.dockModulesEl) return;
      let visibleCount = 0;
      for (const [id, rec] of this.modules.entries()) {
        if (!rec.btnEl) continue;
        const showOnDock = rec.enabled && this._isModulePinned(id);
        rec.btnEl.style.display = showOnDock ? "" : "none";
        if (showOnDock) visibleCount += 1;
      }
      const sepLeft = this.dockEl ? this.dockEl.querySelector("#dfmp-dock-sep-left") : null;
      const sepRight = this.dockEl ? this.dockEl.querySelector("#dfmp-dock-sep-right") : null;
      if (sepLeft) sepLeft.style.display = visibleCount > 0 ? "" : "none";
      if (sepRight) sepRight.style.display = visibleCount > 0 ? "" : "none";
    }

    _updateDockEngagedState() {
      if (!this.dockEl) return;
      let anyActive = false;
      for (const rec of this.modules.values()) {
        if (rec.btnEl && rec.btnEl.classList.contains("active")) {
          anyActive = true;
          break;
        }
      }
      this.dockEl.classList.toggle("engaged", anyActive);
    }

    _mountModuleIfEnabled(id) {
      const rec = this.modules.get(id);
      if (!rec || !rec.enabled || rec.instance || !this.dockModulesEl) return;

      const btn = document.createElement("button");
      btn.className = "dfmp-icon-btn";
      btn.dataset.moduleId = id;
      const tipLabel = `${rec.def.shortName || rec.def.name || id}${rec.def.shortcut ? ` · ${rec.def.shortcut}` : ""}`;
      btn.setAttribute("data-tip", tipLabel);
      const fallbackIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"></circle></svg>`;
      btn.innerHTML = `${rec.def.icon || fallbackIcon}<span class="dfmp-btn-badge"></span>`;

      const badge = btn.querySelector(".dfmp-btn-badge");
      this.dockModulesEl.appendChild(btn);
      rec.btnEl = btn;
      rec.badgeEl = badge;

      const disposers = [];
      rec.disposers = disposers;
      const registerDisposer = (fn) => {
        if (typeof fn === "function") disposers.push(fn);
      };

      const ctx = {
        apiVersion: 1,
        pluginId: id,
        bridge: this.bridge,
        bus: this.bus,
        platform: this,
        on: (evt, fn) => {
          const off = this.bus.on(evt, fn);
          registerDisposer(off);
          return off;
        },
        onDispose: (fn) => registerDisposer(fn),
        storage: {
          get: (k, fb) => storageGet(`mod_${id}_${k}`, fb),
          set: (k, v) => storageSet(`mod_${id}_${k}`, v),
          remove: (k) => storageSet(`mod_${id}_${k}`, undefined)
        },
        ui: {
          root: this.rootEl,
          toast: (m, d) => this.toast(m, d),
          openSidePanel: (opts) => this.openSidePanel({ ...opts, id: (opts && opts.id) || id }),
          closeSidePanel: () => this.closeSidePanel(id),
          getTheme: () => this._glassTheme,
          onThemeChange: (fn) => {
            const off = this.bus.on("theme:changed", (ev) => {
              if (typeof fn === "function") fn(ev && ev.theme ? ev.theme : this._glassTheme);
            });
            registerDisposer(off);
            return off;
          },
          registerShortcut: (key, handler, opts) => {
            const targetKey = String(key || "").toUpperCase();
            const wantCtrl = Boolean(opts && opts.ctrl);
            const wantAlt = Boolean(opts && opts.alt);
            const wantShift = Boolean(opts && opts.shift);
            const listener = (e) => {
              if (!targetKey || String(e.key || "").toUpperCase() !== targetKey) return;
              if (Boolean(e.ctrlKey || e.metaKey) !== wantCtrl || Boolean(e.altKey) !== wantAlt || Boolean(e.shiftKey) !== wantShift) return;
              const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
              if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) return;
              e.preventDefault();
              handler(e);
            };
            window.addEventListener("keydown", listener);
            const off = () => window.removeEventListener("keydown", listener);
            registerDisposer(off);
            return off;
          },
          setButtonActive: (active) => {
            btn.classList.toggle("active", Boolean(active));
            this._updateDockEngagedState();
            if (this.popoverEl && this.popoverEl.classList.contains("open")) {
              this._renderPopoverTools();
            }
          },
          setButtonBadge: (val) => {
            const has = val !== null && val !== undefined && val !== "" && val !== 0;
            badge.textContent = has ? String(val) : "";
            badge.classList.toggle("show", has);
          }
        }
      };

      try {
        rec.instance = rec.def.mount(ctx) || {};
      } catch (err) {
        console.error(`[DFMP] Failed to mount module "${id}":`, err);
        this.toast(`功能 ${rec.def.name || id} 加载失败`);
      }

      btn.addEventListener("click", () => {
        if (rec.instance && typeof rec.instance.toggle === "function") {
          rec.instance.toggle();
        }
      });

      this._refreshDockModuleVisibility();
    }

    _unmountModule(id) {
      const rec = this.modules.get(id);
      if (!rec) return;
      try {
        if (rec.instance && typeof rec.instance.destroy === "function") {
          rec.instance.destroy();
        }
      } catch (err) {
        console.error(`[DFMP] Error destroying module "${id}":`, err);
      }
      if (Array.isArray(rec.disposers)) {
        for (const fn of rec.disposers) {
          try { fn(); } catch {}
        }
        rec.disposers = [];
      }
      rec.instance = null;
      if (rec.btnEl && rec.btnEl.parentNode) {
        rec.btnEl.parentNode.removeChild(rec.btnEl);
      }
      rec.btnEl = null;
      rec.badgeEl = null;
      this.closeSidePanel(id);
      this._refreshDockModuleVisibility();
      this._updateDockEngagedState();
    }

    async setModuleEnabled(id, enabled) {
      const rec = this.modules.get(id);
      const inst = this.installedStore[id];
      if (inst) {
        inst.enabled = Boolean(enabled);
        const host = getHost();
        if (typeof host.saveInstalledPlugin === "function") {
          await Promise.resolve(host.saveInstalledPlugin(inst));
        } else {
          storageSet("installed_plugins_v2", this.installedStore);
        }
      }
      if (rec) {
        rec.enabled = Boolean(enabled);
        if (rec.enabled) {
          this._mountModuleIfEnabled(id);
          this.toast(`已启用功能：${rec.def.name || id}`);
        } else {
          this._unmountModule(id);
          this.toast(`已停用功能：${rec.def.name || id}`);
        }
      }
      this._syncInstalledAndMarketUI();
    }

    _bindGlobalShortcuts() {
      window.addEventListener("keydown", (e) => {
        // Global Quick Command Palette: Alt + K (works even when dock is collapsed!)
        if (e.altKey && !e.ctrlKey && !e.metaKey && String(e.key || "").toLowerCase() === "k") {
          e.preventDefault();
          if (this.cmdEl && this.cmdEl.classList.contains("open")) this.closeCommandPalette();
          else this.openCommandPalette();
          return;
        }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) {
          return;
        }
        const key = String(e.key || "").toUpperCase();
        for (const rec of this.modules.values()) {
          if (!rec.enabled || !rec.def.shortcut) continue;
          if (String(rec.def.shortcut).toUpperCase() === key) {
            e.preventDefault();
            if (rec.instance && typeof rec.instance.toggle === "function") {
              rec.instance.toggle();
            }
            return;
          }
        }
      });
    }
  }

  global.DFMPlatform = new DFMPlatformRuntime();

  if (Array.isArray(global.__DFM_PENDING_MODULES__)) {
    for (const def of global.__DFM_PENDING_MODULES__) {
      global.DFMPlatform.definePlugin(def);
    }
    global.__DFM_PENDING_MODULES__ = [];
  }
})(window);
