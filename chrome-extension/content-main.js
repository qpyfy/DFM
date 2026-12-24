/**
 * SMT DFM Platform Chrome Extension — MAIN World Host Adapter (v1.1.0)
 * Executes BEFORE bundle/core/platform-core.js in MAIN world at document_start.
 */
(function (global) {
  "use strict";

  const CHANNEL = "DFMP_EXT_BRIDGE_V2";
  const STORAGE_PREFIX = "dfmp_v1_";
  const DEFAULT_CORE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const DEFAULT_REGISTRY_URL = "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md";
  let reqCounter = 1;
  let coreVersionHint = "1.1.0";
  const pendingReqs = new Map();

  function callExt(type, payload) {
    return new Promise((resolve) => {
      const reqId = `req_${Date.now()}_${reqCounter++}`;
      const timer = setTimeout(() => {
        pendingReqs.delete(reqId);
        resolve({ ok: false, message: "扩展桥接超时" });
      }, 15000);
      pendingReqs.set(reqId, (res) => {
        clearTimeout(timer);
        resolve(res);
      });
      window.postMessage({ channel: CHANNEL, dir: "to-ext", type, payload, reqId }, "*");
    });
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
    }
  });

  function execViaBlobScript(code, label) {
    return new Promise((resolve, reject) => {
      try {
        const blob = new Blob([`${code}\n//# sourceURL=dfmp://${label}`], { type: "application/javascript" });
        const blobUrl = URL.createObjectURL(blob);
        const s = document.createElement("script");
        s.src = blobUrl;
        s.onload = () => {
          URL.revokeObjectURL(blobUrl);
          s.remove();
          resolve(true);
        };
        s.onerror = () => {
          URL.revokeObjectURL(blobUrl);
          s.remove();
          reject(new Error("脚本注入失败，可能被页面 CSP 限制"));
        };
        (document.head || document.documentElement).appendChild(s);
      } catch (err) {
        reject(err);
      }
    });
  }

  global.__DFM_PLATFORM_HOST__ = {
    mode: "chrome-extension",
    modeLabel: "Chrome/Edge 扩展",
    defaultCoreBaseUrl: DEFAULT_CORE_BASE_URL,
    defaultRegistryUrl: DEFAULT_REGISTRY_URL,
    getInstalledCoreVersion() {
      return coreVersionHint;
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
    setCoreBaseUrl(url) { callExt("SET_URLS", { coreBaseUrl: url }); },
    setRegistryUrl(url) { callExt("SET_URLS", { registryUrl: url }); },
    async fetchText(url) {
      const res = await callExt("FETCH_TEXT", { url, timeoutMs: 10000 });
      if (!res || !res.ok) throw new Error((res && res.message) || "拉取失败");
      return res.text;
    },
    async execPluginCode(code, label) {
      return await execViaBlobScript(code, label);
    },
    async getInstalledPlugins() {
      const res = await callExt("GET_STATE", {});
      if (res && res.ok) {
        if (res.coreVersion) coreVersionHint = res.coreVersion;
        // Only apply hot CSS when its version matches the currently running Core JS to avoid CSS/DOM skew!
        const runningVer = global.DFMPlatform && global.DFMPlatform.version;
        if (res.coreCss && runningVer && res.coreVersion === runningVer) {
          let st = document.getElementById("dfmp-hot-style");
          if (!st) {
            st = document.createElement("style");
            st.id = "dfmp-hot-style";
            (document.head || document.documentElement).appendChild(st);
          }
          st.textContent = res.coreCss;
        }
        return res.installedPlugins || {};
      }
      return {};
    },
    async saveInstalledPlugin(record) {
      await callExt("SAVE_PLUGIN", { record });
    },
    async removeInstalledPlugin(id) {
      await callExt("REMOVE_PLUGIN", { id });
    },
    async probeCoreUpdate(baseUrl) {
      return await callExt("PROBE_CORE", { baseUrl });
    },
    async applyCoreUpdate(baseUrl, manifest) {
      return await callExt("APPLY_CORE", { baseUrl, manifest });
    },
    async clearCache() {
      return await callExt("CLEAR_CACHE", {});
    }
  };
})(window);
