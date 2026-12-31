/**
 * SMT DFM ERP Edge Store Extension — MAIN World Static Host Adapter (MV3)
 * Executes ONLY statically bundled plugin factories inside this extension package.
 */
(function (global) {
  "use strict";

  const CHANNEL = "DFMP_EXT_BRIDGE_V2";
  const STORAGE_PREFIX = "dfmp_v1_";
  const EXT_VERSION = "2.2.5";
  let reqCounter = 1;
  let coreVersionHint = EXT_VERSION;
  const pendingReqs = new Map();

  function callExt(type, payload) {
    return new Promise((resolve) => {
      const reqId = "req_" + Date.now() + "_" + (reqCounter++);
      const timer = setTimeout(() => {
        pendingReqs.delete(reqId);
        resolve({ ok: false, message: "扩展桥接超时" });
      }, 8000);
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

  function resolvePluginId(code, label) {
    if (typeof code === "string" && code.startsWith("__DFMP_STATIC__:")) {
      return code.slice("__DFMP_STATIC__:".length).trim();
    }
    if (typeof label === "string") {
      const m = label.match(/(?:installed|market)\/([^@\/]+)/);
      if (m && m[1]) return m[1];
    }
    return "";
  }

  global.__DFM_PLATFORM_HOST__ = {
    mode: "edge-store-extension",
    modeLabel: "Microsoft Edge 商店安全版",
    defaultCoreBaseUrl: "",
    defaultRegistryUrl: "",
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
    setCoreBaseUrl() {},
    setRegistryUrl() {},
    async fetchText() {
      throw new Error("Edge 商店安全版使用内置离线模块（由商店自动更新）");
    },
    async execPluginCode(code, label) {
      const pid = resolvePluginId(code, label);
      const factories = global.__DFM_STATIC_PLUGIN_FACTORIES__;
      if (pid && factories && typeof factories[pid] === "function") {
        factories[pid](global);
        return true;
      }
      throw new Error("未找到内置静态模块: " + (pid || label || "unknown"));
    },
    async getInstalledPlugins() {
      const res = await callExt("GET_STATE", {});
      if (res && res.ok) {
        if (res.coreVersion) coreVersionHint = res.coreVersion;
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
    async probeCoreUpdate() {
      return {
        ok: true,
        manifest: { platformVersion: coreVersionHint, core: { version: coreVersionHint } },
        resolvedBaseUrl: "Microsoft Edge Add-ons"
      };
    },
    async applyCoreUpdate() {
      return { ok: true, message: "Microsoft Edge 商店版会自动静默更新，无需手动操作" };
    },
    async clearCache() {
      return await callExt("CLEAR_CACHE", {});
    }
  };
})(window);
