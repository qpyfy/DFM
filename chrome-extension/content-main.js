/**
 * SMT DFM Platform Chrome Extension — MAIN World Host Adapter
 * Runs BEFORE bundle/core/platform-core.js in MAIN world at document_start.
 */
(function (global) {
  "use strict";

  const CHANNEL = "DFMP_EXT_BRIDGE_V1";
  const STORAGE_PREFIX = "dfmp_v1_";
  const DEFAULT_GITHUB_UPDATE_BASE = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  let reqCounter = 1;
  let installedVersionHint = "";
  const pendingReqs = new Map();

  function callExtBridge(type, payload) {
    return new Promise((resolve) => {
      const reqId = `req_${Date.now()}_${reqCounter++}`;
      const timer = setTimeout(() => {
        pendingReqs.delete(reqId);
        resolve({ ok: false, message: "扩展桥接超时" });
      }, 20000);
      pendingReqs.set(reqId, (res) => {
        clearTimeout(timer);
        resolve(res);
      });
      window.postMessage({ channel: CHANNEL, dir: "to-ext", type, payload, reqId }, "*");
    });
  }

  function applyHotPayload(cache) {
    if (!cache) return { applied: 0, blockedByCsp: false };
    let applied = 0;
    let blockedByCsp = false;

    if (cache.platformVersion) {
      installedVersionHint = String(cache.platformVersion);
      try {
        localStorage.setItem(STORAGE_PREFIX + "installed_platform_version", JSON.stringify(installedVersionHint));
      } catch {}
    }

    if (cache.css) {
      let st = document.getElementById("dfmp-hot-style");
      if (!st) {
        st = document.createElement("style");
        st.id = "dfmp-hot-style";
        (document.head || document.documentElement).appendChild(st);
      }
      st.textContent = cache.css;
    }

    if (Array.isArray(cache.modules)) {
      for (const mod of cache.modules) {
        if (!mod || !mod.code) continue;
        try {
          const blob = new Blob([mod.code], { type: "application/javascript" });
          const blobUrl = URL.createObjectURL(blob);
          const s = document.createElement("script");
          s.src = blobUrl;
          s.onload = () => URL.revokeObjectURL(blobUrl);
          s.onerror = () => URL.revokeObjectURL(blobUrl);
          (document.head || document.documentElement).appendChild(s);
          applied += 1;
        } catch {
          blockedByCsp = true;
        }
      }
    }
    return { applied, blockedByCsp };
  }

  window.addEventListener("message", (ev) => {
    if (ev.source !== window || !ev.data || ev.data.channel !== CHANNEL || ev.data.dir !== "from-ext") {
      return;
    }
    const { type, payload, reqId } = ev.data;
    if (type === "RESPONSE" && reqId && pendingReqs.has(reqId)) {
      const fn = pendingReqs.get(reqId);
      pendingReqs.delete(reqId);
      fn(payload);
    } else if (type === "BOOT_HOT_CACHE" && payload) {
      if (payload.baseUrl) {
        try {
          localStorage.setItem(STORAGE_PREFIX + "update_base_url", JSON.stringify(payload.baseUrl));
        } catch {}
      }
      if (payload.installedVersion) {
        installedVersionHint = String(payload.installedVersion);
        try {
          localStorage.setItem(STORAGE_PREFIX + "installed_platform_version", JSON.stringify(installedVersionHint));
        } catch {}
      }
      if (payload.cache) {
        setTimeout(() => applyHotPayload(payload.cache), 80);
      }
    }
  });

  global.__DFM_PLATFORM_HOST__ = {
    mode: "chrome-extension",
    modeLabel: "Chrome 扩展",
    defaultUpdateBaseUrl: DEFAULT_GITHUB_UPDATE_BASE,
    getInstalledVersion() {
      if (installedVersionHint) return installedVersionHint;
      try {
        const raw = localStorage.getItem(STORAGE_PREFIX + "installed_platform_version");
        return raw ? JSON.parse(raw) : "1.0.0";
      } catch {
        return "1.0.0";
      }
    },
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
    setUpdateBaseUrl(url) {
      callExtBridge("SET_URL", { baseUrl: url });
    },
    async probeUpdates(baseUrl) {
      return await callExtBridge("PROBE_UPDATES", { baseUrl });
    },
    async applyUpdates(baseUrl, manifest) {
      const res = await callExtBridge("APPLY_UPDATES", { baseUrl, manifest });
      if (res && res.ok && res.cache) {
        const execRes = applyHotPayload(res.cache);
        if (execRes.blockedByCsp) {
          res.message += "（页面 CSP 限制动态执行，请刷新或使用新版扩展包）";
        }
      }
      return res;
    },
    async checkUpdates(baseUrl) {
      return await this.applyUpdates(baseUrl, null);
    },
    async clearHotCache() {
      installedVersionHint = "";
      try { localStorage.removeItem(STORAGE_PREFIX + "installed_platform_version"); } catch {}
      return await callExtBridge("CLEAR_HOT_CACHE", {});
    }
  };
})(window);
