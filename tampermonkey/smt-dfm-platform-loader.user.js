// ==UserScript==
// @name         SMT DFM ERP 增强插件平台（GitHub 热更新轻壳版）
// @namespace    https://github.com/qpyfy/DFM
// @version      1.0.0
// @description  嘉立创内网 ERP 3D/2D 视图模块化增强平台：默认从 GitHub (qpyfy/DFM) 检测新版本并提醒用户是否更新（支持 jsDelivr 镜像自动加速）。
// @author       SMT DFM Team
// @match        https://nw.jlcerp.com/engineering/smt/smtWeldDFMClient.html*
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
// @connect      *
// ==/UserScript==

(function () {
  "use strict";

  const DEFAULT_UPDATE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const GITHUB_MIRRORS = [
    "https://raw.githubusercontent.com/qpyfy/DFM/main/src",
    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",
    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"
  ];
  const CACHE_KEY = "dfmp_tm_hot_cache_v1";
  const URL_KEY = "dfmp_tm_update_base_url";
  const KV_PREFIX = "dfmp_kv_";
  const pageWin = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;

  function normalizeBaseUrl(raw) {
    let s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    const m = s.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/tree\/([^/]+)(?:\/(.*))?)?$/i);
    if (m) {
      const sub = (m[4] || "src").replace(/^\/+|\/+$/g, "");
      return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3] || "main"}/${sub}`;
    }
    return s;
  }

  function getUpdateBaseUrl() {
    const saved = GM_getValue(URL_KEY, "");
    return normalizeBaseUrl(saved || DEFAULT_UPDATE_BASE_URL);
  }

  function buildCandidateBases(baseUrl) {
    const primary = normalizeBaseUrl(baseUrl || getUpdateBaseUrl());
    const list = [];
    if (primary) list.push(primary);
    if (primary === DEFAULT_UPDATE_BASE_URL || primary.includes("qpyfy/DFM")) {
      for (const m of GITHUB_MIRRORS) {
        if (!list.includes(m)) list.push(m);
      }
    }
    return list;
  }

  function gmFetchText(url, timeoutMs = 8000) {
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

  async function fetchManifestWithFallback(baseUrl) {
    const bases = buildCandidateBases(baseUrl);
    let lastErr = null;
    for (const b of bases) {
      try {
        const text = await gmFetchText(`${b}/manifest.json`, 7000);
        const manifest = JSON.parse(text);
        return { ok: true, manifest, resolvedBaseUrl: b };
      } catch (err) {
        lastErr = err;
      }
    }
    return {
      ok: false,
      message: `无法连接更新源：${lastErr && lastErr.message ? lastErr.message : "请检查网络"}`
    };
  }

  function execInPageContext(code, label) {
    try {
      const fn = new Function("window", `${code}\n//# sourceURL=dfmp://${label}`);
      fn(pageWin);
      return true;
    } catch (err) {
      console.error(`[DFMP Loader] 执行失败 (${label}):`, err);
      return false;
    }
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

  function bootFromCache(cache) {
    if (!cache || !cache.coreJs) return false;
    injectCss(cache.css || "");
    execInPageContext(cache.coreJs, "core/platform-core.js");
    if (Array.isArray(cache.modules)) {
      for (const m of cache.modules) {
        if (m && m.code) execInPageContext(m.code, `modules/${m.id}.js`);
      }
    }
    return true;
  }

  async function downloadAndApplyBundle(baseUrl, preloadedManifest) {
    let manifest = preloadedManifest;
    let resolvedBase = normalizeBaseUrl(baseUrl || getUpdateBaseUrl());

    if (!manifest) {
      const probed = await fetchManifestWithFallback(resolvedBase);
      if (!probed.ok) return probed;
      manifest = probed.manifest;
      resolvedBase = probed.resolvedBaseUrl;
    }

    const coreJs = await gmFetchText(`${resolvedBase}/${String(manifest.core.js).replace(/^\/+/, "")}`, 12000);
    const css = manifest.core.css
      ? await gmFetchText(`${resolvedBase}/${String(manifest.core.css).replace(/^\/+/, "")}`, 12000).catch(() => "")
      : "";

    const mods = [];
    for (const m of (manifest.modules || [])) {
      if (!m || !m.id || !m.entry) continue;
      const code = await gmFetchText(`${resolvedBase}/${String(m.entry).replace(/^\/+/, "")}`, 12000);
      mods.push({ id: m.id, name: m.name || m.id, version: m.version || "1.0.0", code });
    }

    const nextCache = {
      baseUrl: resolvedBase,
      platformVersion: manifest.platformVersion || "1.0.0",
      updatedAt: new Date().toISOString(),
      css,
      coreJs,
      modules: mods
    };

    GM_setValue(CACHE_KEY, nextCache);
    GM_setValue(KV_PREFIX + "installed_platform_version", nextCache.platformVersion);

    if (!pageWin.DFMPlatform || !pageWin.DFMPlatform.__initialized) {
      bootFromCache(nextCache);
    } else {
      injectCss(css);
      for (const m of mods) {
        execInPageContext(m.code, `modules/${m.id}.js`);
      }
    }

    const names = mods.map((m) => `${m.id}@${m.version}`).join(", ");
    return {
      ok: true,
      message: `已更新至 v${nextCache.platformVersion}（${mods.length} 个模块：${names}）`
    };
  }

  // Expose unified Host Adapter to platform-core.js
  pageWin.__DFM_PLATFORM_HOST__ = {
    mode: "tampermonkey-loader",
    modeLabel: "油猴热更新",
    defaultUpdateBaseUrl: DEFAULT_UPDATE_BASE_URL,
    getInstalledVersion() {
      const c = GM_getValue(CACHE_KEY, null);
      return (c && c.platformVersion) || GM_getValue(KV_PREFIX + "installed_platform_version", "1.0.0");
    },
    storageGet(key, fallback) {
      return GM_getValue(KV_PREFIX + key, fallback);
    },
    storageSet(key, val) {
      GM_setValue(KV_PREFIX + key, val);
    },
    setUpdateBaseUrl(url) {
      GM_setValue(URL_KEY, normalizeBaseUrl(url));
    },
    async probeUpdates(baseUrl) {
      return await fetchManifestWithFallback(baseUrl);
    },
    async applyUpdates(baseUrl, manifest) {
      return await downloadAndApplyBundle(baseUrl, manifest);
    },
    async checkUpdates(baseUrl) {
      return await downloadAndApplyBundle(baseUrl, null);
    },
    async clearHotCache() {
      GM_deleteValue(CACHE_KEY);
      return { ok: true };
    }
  };

  // Tampermonkey popup menu shortcuts
  if (typeof GM_registerMenuCommand === "function") {
    GM_registerMenuCommand("🔍 检测新版本更新", () => {
      if (pageWin.DFMPlatform && typeof pageWin.DFMPlatform.probeForUpdates === "function") {
        pageWin.DFMPlatform.probeForUpdates({ silent: false, forceShowPrompt: true });
      } else {
        downloadAndApplyBundle(getUpdateBaseUrl(), null)
          .then((r) => alert(r.message))
          .catch((e) => alert("拉取失败：" + e.message));
      }
    });
    GM_registerMenuCommand("⚙️ 设置更新源地址", () => {
      const cur = getUpdateBaseUrl();
      const next = prompt("请输入更新源地址（默认 GitHub：qpyfy/DFM）：", cur);
      if (next === null) return;
      const clean = normalizeBaseUrl(next);
      GM_setValue(URL_KEY, clean);
      GM_setValue(KV_PREFIX + "update_base_url", clean);
      alert("已保存更新源：" + clean);
    });
    GM_registerMenuCommand("🗑️ 清除本地缓存", () => {
      GM_deleteValue(CACHE_KEY);
      alert("已清除本地缓存，刷新页面将重新拉取最新版本。");
    });
  }

  // Cold start: if cached locally, boot immediately (platform-core will automatically probe GitHub and prompt user if newer!)
  // If first-time install with empty cache, bootstrap once from GitHub.
  const cached = GM_getValue(CACHE_KEY, null);
  const bootedFromCache = bootFromCache(cached);
  if (!bootedFromCache) {
    downloadAndApplyBundle(getUpdateBaseUrl(), null).catch((err) => {
      console.warn("[DFMP Loader] 首次从 GitHub 初始化失败:", err && err.message ? err.message : err);
    });
  }
})();
