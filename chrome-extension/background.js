/**
 * SMT DFM Platform Chrome Extension — Background Service Worker (MV3, v1.1.0)
 * Decoupled architecture:
 * - Proxies CORS/Mixed-Content-free fetches for GitHub Wiki Plugin Marketplace & individual plugin JS
 * - Stores user-installed feature plugins independently in chrome.storage.local
 * - Checks Core platform updates independently of feature plugins
 */
"use strict";

const DEFAULT_CORE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
const DEFAULT_REGISTRY_URL = "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md";
const CORE_MIRRORS = [
  "https://raw.githubusercontent.com/qpyfy/DFM/main/src",
  "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",
  "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"
];

const PLUGINS_KEY = "dfmp_ext_installed_plugins_v2";
const CORE_CACHE_KEY = "dfmp_ext_core_cache_v2";
const CORE_URL_KEY = "dfmp_ext_core_url_v2";
const REG_URL_KEY = "dfmp_ext_registry_url_v2";

async function fetchText(url, timeoutMs = 9000) {
  const sep = url.includes("?") ? "&" : "?";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(`${url}${sep}_ts=${Date.now()}`, {
      cache: "no-store",
      signal: controller.signal
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status} (${url})`);
    return await resp.text();
  } finally {
    clearTimeout(timer);
  }
}

async function probeCoreManifest(baseUrl) {
  const stored = await chrome.storage.local.get([CORE_URL_KEY]);
  const primary = String(baseUrl || stored[CORE_URL_KEY] || DEFAULT_CORE_BASE_URL).trim().replace(/\/+$/, "");
  const candidates = [primary];
  if (primary.includes("qpyfy/DFM")) {
    for (const m of CORE_MIRRORS) if (!candidates.includes(m)) candidates.push(m);
  }
  let lastErr = null;
  for (const b of candidates) {
    try {
      const text = await fetchText(`${b}/manifest.json`, 7000);
      return { ok: true, manifest: JSON.parse(text), resolvedBaseUrl: b };
    } catch (err) {
      lastErr = err;
    }
  }
  return { ok: false, message: lastErr ? lastErr.message : "无法连接主插件更新源" };
}

async function applyCoreUpdate(baseUrl, preloadedManifest) {
  let manifest = preloadedManifest;
  let resolvedBase = String(baseUrl || DEFAULT_CORE_BASE_URL).trim().replace(/\/+$/, "");
  if (!manifest) {
    const p = await probeCoreManifest(resolvedBase);
    if (!p.ok) return p;
    manifest = p.manifest;
    resolvedBase = p.resolvedBaseUrl;
  }
  const css = manifest.core && manifest.core.css
    ? await fetchText(`${resolvedBase}/${String(manifest.core.css).replace(/^\/+/, "")}`, 12000).catch(() => "")
    : "";
  const coreCache = {
    version: (manifest.core && manifest.core.version) || manifest.platformVersion || "1.1.0",
    baseUrl: resolvedBase,
    updatedAt: new Date().toISOString(),
    css
  };
  await chrome.storage.local.set({ [CORE_CACHE_KEY]: coreCache });
  await chrome.action.setBadgeText({ text: "" }).catch(() => {});
  return { ok: true, cache: coreCache, message: `主插件信息已同步至 v${coreCache.version}` };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg !== "object") return false;

  if (msg.type === "DFMP_FETCH_TEXT") {
    fetchText(msg.url, msg.timeoutMs || 9000)
      .then((text) => sendResponse({ ok: true, text }))
      .catch((err) => sendResponse({ ok: false, message: String(err && err.message ? err.message : err) }));
    return true;
  }

  if (msg.type === "DFMP_GET_STATE") {
    chrome.storage.local.get([PLUGINS_KEY, CORE_CACHE_KEY, CORE_URL_KEY, REG_URL_KEY]).then((data) => {
      const extVer = (() => { try { return chrome.runtime.getManifest().version || "1.1.0"; } catch { return "1.1.0"; } })();
      sendResponse({
        ok: true,
        installedPlugins: data[PLUGINS_KEY] || {},
        coreVersion: (data[CORE_CACHE_KEY] && data[CORE_CACHE_KEY].version) || extVer,
        coreCss: (data[CORE_CACHE_KEY] && data[CORE_CACHE_KEY].css) || "",
        coreBaseUrl: data[CORE_URL_KEY] || DEFAULT_CORE_BASE_URL,
        registryUrl: data[REG_URL_KEY] || DEFAULT_REGISTRY_URL
      });
    });
    return true;
  }

  if (msg.type === "DFMP_SAVE_PLUGIN") {
    chrome.storage.local.get([PLUGINS_KEY]).then(async (data) => {
      const map = (data[PLUGINS_KEY] && typeof data[PLUGINS_KEY] === "object") ? data[PLUGINS_KEY] : {};
      if (msg.record && msg.record.id) {
        map[msg.record.id] = msg.record;
        await chrome.storage.local.set({ [PLUGINS_KEY]: map });
      }
      sendResponse({ ok: true });
    });
    return true;
  }

  if (msg.type === "DFMP_REMOVE_PLUGIN") {
    chrome.storage.local.get([PLUGINS_KEY]).then(async (data) => {
      const map = (data[PLUGINS_KEY] && typeof data[PLUGINS_KEY] === "object") ? data[PLUGINS_KEY] : {};
      if (msg.id) {
        delete map[msg.id];
        await chrome.storage.local.set({ [PLUGINS_KEY]: map });
      }
      sendResponse({ ok: true });
    });
    return true;
  }

  if (msg.type === "DFMP_SET_URLS") {
    const patch = {};
    if (typeof msg.coreBaseUrl === "string") patch[CORE_URL_KEY] = msg.coreBaseUrl.trim().replace(/\/+$/, "");
    if (typeof msg.registryUrl === "string") patch[REG_URL_KEY] = msg.registryUrl.trim().replace(/\/+$/, "");
    chrome.storage.local.set(patch).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (msg.type === "DFMP_PROBE_CORE") {
    probeCoreManifest(msg.baseUrl)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ ok: false, message: String(err && err.message ? err.message : err) }));
    return true;
  }

  if (msg.type === "DFMP_APPLY_CORE") {
    applyCoreUpdate(msg.baseUrl, msg.manifest || null)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ ok: false, message: String(err && err.message ? err.message : err) }));
    return true;
  }

  if (msg.type === "DFMP_CLEAR_CACHE") {
    chrome.storage.local.remove([PLUGINS_KEY, CORE_CACHE_KEY]).then(async () => {
      await chrome.action.setBadgeText({ text: "" }).catch(() => {});
      sendResponse({ ok: true });
    });
    return true;
  }

  return false;
});
