// ==UserScript==
// @name         SMT DFM ERP 增强插件平台（GitHub Wiki 插件市场 · 轻壳版）
// @namespace    https://github.com/qpyfy/DFM
// @version      2.2.4
// @description  嘉立创内网 ERP 增强插件平台：主程序与功能彻底分离，内置 GitHub Wiki 插件市场（qpyfy/DFM/wiki），按需自由安装/卸载/单独升级各功能插件。
// @author       SMT DFM Team
// @match        https://nw.jlcerp.com/*
// @updateURL    https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js
// @downloadURL  https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js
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

(function () {
  "use strict";

  const DEFAULT_CORE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const DEFAULT_REGISTRY_URL = "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md";
  const CORE_MIRRORS = [
    "https://raw.githubusercontent.com/qpyfy/DFM/main/src",
    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",
    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"
  ];
  const CORE_CACHE_KEY = "dfmp_tm_core_cache_v2";
  const PLUGINS_KEY = "dfmp_tm_installed_plugins_v2";
  const CORE_URL_KEY = "dfmp_tm_core_url_v2";
  const REG_URL_KEY = "dfmp_tm_registry_url_v2";
  const KV_PREFIX = "dfmp_kv_";
  const pageWin = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;

  function gmFetchText(url, timeoutMs = 9000) {
    return new Promise((resolve, reject) => {
      const sep = url.includes("?") ? "&" : "?";
      GM_xmlhttpRequest({
        method: "GET",
        url: `${url}${sep}_ts=${Date.now()}`,
        timeout: timeoutMs,
        onload(resp) {
          if (resp.status >= 200 && resp.status < 300) resolve(resp.responseText);
          else reject(new Error(`HTTP ${resp.status} (${url})`));
        },
        onerror() { reject(new Error(`网络错误 (${url})`)); },
        ontimeout() { reject(new Error(`请求超时 (${url})`)); }
      });
    });
  }

  function execInPage(code, label) {
    const fn = new Function("window", `${code}\n//# sourceURL=dfmp://${label}`);
    fn(pageWin);
    return true;
  }

  function injectCss(cssText) {
    if (!cssText) return;
    pageWin.__DFM_PLATFORM_CSS__ = cssText;
    const apply = () => {
      let st = document.getElementById("dfmp-core-style");
      if (!st) {
        st = document.createElement("style");
        st.id = "dfmp-core-style";
        (document.head || document.documentElement).appendChild(st);
      }
      st.textContent = cssText;
    };
    if (document.head || document.documentElement) apply();
    else document.addEventListener("DOMContentLoaded", apply, { once: true });
  }

  async function probeCoreManifest(baseUrl) {
    const primary = String(baseUrl || GM_getValue(CORE_URL_KEY, "") || DEFAULT_CORE_BASE_URL).trim().replace(/\/+$/, "");
    const bases = [primary];
    if (primary.includes("qpyfy/DFM")) {
      for (const m of CORE_MIRRORS) if (!bases.includes(m)) bases.push(m);
    }
    let lastErr = null;
    for (const b of bases) {
      try {
        const text = await gmFetchText(`${b}/manifest.json`, 7000);
        return { ok: true, manifest: JSON.parse(text), resolvedBaseUrl: b };
      } catch (err) {
        lastErr = err;
      }
    }
    return { ok: false, message: lastErr ? lastErr.message : "无法连接主插件更新源" };
  }

  async function downloadAndSaveCore(baseUrl, preloadedManifest) {
    let manifest = preloadedManifest;
    let resolvedBase = String(baseUrl || DEFAULT_CORE_BASE_URL).trim().replace(/\/+$/, "");
    if (!manifest) {
      const p = await probeCoreManifest(resolvedBase);
      if (!p.ok) return p;
      manifest = p.manifest;
      resolvedBase = p.resolvedBaseUrl;
    }
    const coreJs = await gmFetchText(`${resolvedBase}/${String(manifest.core.js).replace(/^\/+/, "")}`, 12000);
    const css = manifest.core.css
      ? await gmFetchText(`${resolvedBase}/${String(manifest.core.css).replace(/^\/+/, "")}`, 12000).catch(() => "")
      : "";
    const coreCache = {
      version: (manifest.core && manifest.core.version) || manifest.platformVersion || "1.1.0",
      baseUrl: resolvedBase,
      updatedAt: new Date().toISOString(),
      css,
      coreJs
    };
    GM_setValue(CORE_CACHE_KEY, coreCache);
    if (!pageWin.DFMPlatform || !pageWin.DFMPlatform.__initialized) {
      injectCss(css);
      execInPage(coreJs, `core/platform-core@${coreCache.version}.js`);
    }
    // Note: when Core is already running on the current page, do NOT hot-swap CSS alone
    // (mixing new CSS with old JS/DOM breaks layout); both new JS & CSS activate atomically on F5 reload!
    return { ok: true, version: coreCache.version, needsReload: Boolean(pageWin.DFMPlatform && pageWin.DFMPlatform.__initialized) };
  }

  pageWin.__DFM_PLATFORM_HOST__ = {
    mode: "tampermonkey-loader",
    modeLabel: "油猴轻壳版",
    defaultCoreBaseUrl: DEFAULT_CORE_BASE_URL,
    defaultRegistryUrl: DEFAULT_REGISTRY_URL,
    getInstalledCoreVersion() {
      const c = GM_getValue(CORE_CACHE_KEY, null);
      return (c && c.version) || "1.1.0";
    },
    storageGet(key, fallback) { return GM_getValue(KV_PREFIX + key, fallback); },
    storageSet(key, val) { GM_setValue(KV_PREFIX + key, val); },
    setCoreBaseUrl(url) { GM_setValue(CORE_URL_KEY, String(url || "").trim().replace(/\/+$/, "")); },
    setRegistryUrl(url) { GM_setValue(REG_URL_KEY, String(url || "").trim().replace(/\/+$/, "")); },
    async fetchText(url) { return await gmFetchText(url, 10000); },
    execPluginCode(code, label) { return execInPage(code, label); },
    getInstalledPlugins() {
      const m = GM_getValue(PLUGINS_KEY, {});
      return (m && typeof m === "object") ? m : {};
    },
    saveInstalledPlugin(rec) {
      const m = this.getInstalledPlugins();
      m[rec.id] = rec;
      GM_setValue(PLUGINS_KEY, m);
    },
    removeInstalledPlugin(id) {
      const m = this.getInstalledPlugins();
      delete m[id];
      GM_setValue(PLUGINS_KEY, m);
    },
    async probeCoreUpdate(baseUrl) { return await probeCoreManifest(baseUrl); },
    async applyCoreUpdate(baseUrl, manifest) { return await downloadAndSaveCore(baseUrl, manifest); },
    async clearCache() {
      GM_deleteValue(CORE_CACHE_KEY);
      GM_deleteValue(PLUGINS_KEY);
      return { ok: true };
    }
  };

  if (typeof GM_registerMenuCommand === "function") {
    GM_registerMenuCommand("打开 GitHub Wiki 插件市场", () => {
      pageWin.DFMPlatform && pageWin.DFMPlatform.openManager && pageWin.DFMPlatform.openManager("market");
    });
    GM_registerMenuCommand("检测已装功能与主程序更新", () => {
      if (!pageWin.DFMPlatform) return;
      pageWin.DFMPlatform.refreshMarketplace({ silent: false, forcePrompt: true });
      pageWin.DFMPlatform.probeCoreUpdate({ silent: false, forceShowPrompt: true });
    });
  }

  // Boot core ONLY (user-installed feature plugins are loaded independently by platform-core!)
  const cachedCore = GM_getValue(CORE_CACHE_KEY, null);
  if (cachedCore && cachedCore.coreJs) {
    injectCss(cachedCore.css || "");
    execInPage(cachedCore.coreJs, `core/platform-core@${cachedCore.version}.js`);
  } else {
    downloadAndSaveCore(GM_getValue(CORE_URL_KEY, "") || DEFAULT_CORE_BASE_URL, null).catch((err) => {
      console.warn("[DFMP Loader] 首次初始化主插件失败:", err && err.message ? err.message : err);
    });
  }
})();
