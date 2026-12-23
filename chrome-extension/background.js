/**
 * SMT DFM Platform Chrome Extension — Background Service Worker (MV3)
 * - Default update source: GitHub (qpyfy/DFM) with automatic jsDelivr mirror fallback
 * - Two-stage update flow: probeUpdates (check manifest only + set NEW badge) -> applyUpdates (only when user confirms!)
 */
"use strict";

const DEFAULT_UPDATE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
const GITHUB_MIRRORS = [
  "https://raw.githubusercontent.com/qpyfy/DFM/main/src",
  "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",
  "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"
];
const CACHE_KEY = "dfmp_ext_hot_cache_v1";
const URL_KEY = "dfmp_ext_update_base_url";
const PROBE_KEY = "dfmp_ext_last_probe_v1";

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

function buildCandidateBases(baseUrl) {
  const primary = normalizeBaseUrl(baseUrl || DEFAULT_UPDATE_BASE_URL);
  const list = [];
  if (primary) list.push(primary);
  if (primary === DEFAULT_UPDATE_BASE_URL || primary.includes("qpyfy/DFM")) {
    for (const m of GITHUB_MIRRORS) {
      if (!list.includes(m)) list.push(m);
    }
  }
  return list;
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

async function fetchText(url, timeoutMs = 8000) {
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

async function setBadge(hasUpdate) {
  try {
    if (hasUpdate) {
      await chrome.action.setBadgeText({ text: "NEW" });
      await chrome.action.setBadgeBackgroundColor({ color: "#f97316" });
    } else {
      await chrome.action.setBadgeText({ text: "" });
    }
  } catch {}
}

async function getInstalledVersion() {
  const data = await chrome.storage.local.get([CACHE_KEY]);
  if (data[CACHE_KEY] && data[CACHE_KEY].platformVersion) {
    return String(data[CACHE_KEY].platformVersion);
  }
  try {
    return chrome.runtime.getManifest().version || "1.0.0";
  } catch {
    return "1.0.0";
  }
}

async function probeManifestWithFallback(baseUrl) {
  const stored = await chrome.storage.local.get([URL_KEY]);
  const target = normalizeBaseUrl(baseUrl || stored[URL_KEY] || DEFAULT_UPDATE_BASE_URL);
  const candidates = buildCandidateBases(target);

  let lastErr = null;
  for (const b of candidates) {
    try {
      const text = await fetchText(`${b}/manifest.json`, 7000);
      const manifest = JSON.parse(text);
      const localVersion = await getInstalledVersion();
      const remoteVersion = String(manifest.platformVersion || localVersion);
      const hasUpdate = compareSemver(remoteVersion, localVersion) > 0;
      await setBadge(hasUpdate);
      const probeSummary = {
        ok: true,
        hasUpdate,
        localVersion,
        remoteVersion,
        updatedAt: manifest.updatedAt || "",
        changelog: manifest.changelog || "",
        resolvedBaseUrl: b,
        checkedAt: new Date().toISOString(),
        manifest
      };
      await chrome.storage.local.set({ [PROBE_KEY]: probeSummary });
      return probeSummary;
    } catch (err) {
      lastErr = err;
    }
  }
  return {
    ok: false,
    hasUpdate: false,
    message: `无法连接更新源：${lastErr && lastErr.message ? lastErr.message : "请检查网络"}`
  };
}

async function applyHotUpdate(baseUrl, preloadedManifest) {
  let manifest = preloadedManifest;
  let cleanBase = normalizeBaseUrl(baseUrl || DEFAULT_UPDATE_BASE_URL);

  if (!manifest) {
    const probed = await probeManifestWithFallback(cleanBase);
    if (!probed.ok) return probed;
    manifest = probed.manifest;
    cleanBase = probed.resolvedBaseUrl;
  }

  const modules = Array.isArray(manifest.modules) ? manifest.modules : [];
  const fetchedModules = [];
  for (const mod of modules) {
    if (!mod || !mod.id || !mod.entry) continue;
    const modUrl = `${cleanBase}/${String(mod.entry).replace(/^\/+/, "")}`;
    const code = await fetchText(modUrl, 12000);
    fetchedModules.push({
      id: mod.id,
      version: mod.version || "1.0.0",
      name: mod.name || mod.id,
      code
    });
  }

  let cssText = "";
  if (manifest.core && manifest.core.css) {
    const cssUrl = `${cleanBase}/${String(manifest.core.css).replace(/^\/+/, "")}`;
    cssText = await fetchText(cssUrl, 12000).catch(() => "");
  }

  const cachePayload = {
    baseUrl: cleanBase,
    platformVersion: manifest.platformVersion || "1.0.0",
    updatedAt: new Date().toISOString(),
    css: cssText,
    modules: fetchedModules
  };

  await chrome.storage.local.set({
    [URL_KEY]: cleanBase,
    [CACHE_KEY]: cachePayload
  });
  await setBadge(false);

  const names = fetchedModules.map((m) => `${m.id}@${m.version}`).join(", ");
  return {
    ok: true,
    cache: cachePayload,
    message: `已更新至 v${cachePayload.platformVersion}（${fetchedModules.length} 个模块：${names || "无"}）`
  };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg !== "object") return false;

  if (msg.type === "DFMP_PROBE_UPDATES") {
    probeManifestWithFallback(msg.baseUrl)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ ok: false, hasUpdate: false, message: String(err && err.message ? err.message : err) }));
    return true;
  }

  if (msg.type === "DFMP_APPLY_UPDATES" || msg.type === "DFMP_CHECK_UPDATES") {
    applyHotUpdate(msg.baseUrl, msg.manifest || null)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ ok: false, message: String(err && err.message ? err.message : err) }));
    return true;
  }

  if (msg.type === "DFMP_GET_HOT_CACHE") {
    chrome.storage.local.get([CACHE_KEY, URL_KEY, PROBE_KEY]).then(async (data) => {
      sendResponse({
        ok: true,
        baseUrl: data[URL_KEY] || DEFAULT_UPDATE_BASE_URL,
        installedVersion: await getInstalledVersion(),
        cache: data[CACHE_KEY] || null,
        lastProbe: data[PROBE_KEY] || null
      });
    });
    return true;
  }

  if (msg.type === "DFMP_SET_URL") {
    const clean = normalizeBaseUrl(msg.baseUrl);
    chrome.storage.local.set({ [URL_KEY]: clean }).then(() => {
      sendResponse({ ok: true, baseUrl: clean });
    });
    return true;
  }

  if (msg.type === "DFMP_CLEAR_HOT_CACHE") {
    chrome.storage.local.remove([CACHE_KEY, PROBE_KEY]).then(async () => {
      await setBadge(false);
      sendResponse({ ok: true, message: "已清除热更新缓存" });
    });
    return true;
  }

  return false;
});
