/**
 * SMT DFM Platform Chrome Extension — ISOLATED World Bridge (v1.1.0)
 * Bridges MAIN world Plugin Marketplace <-> chrome.storage.local & background CORS-free fetch.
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

    if (type === "FETCH_TEXT") {
      forward({ type: "DFMP_FETCH_TEXT", url: payload && payload.url, timeoutMs: payload && payload.timeoutMs });
    } else if (type === "GET_STATE") {
      forward({ type: "DFMP_GET_STATE" });
    } else if (type === "SAVE_PLUGIN") {
      forward({ type: "DFMP_SAVE_PLUGIN", record: payload && payload.record });
    } else if (type === "REMOVE_PLUGIN") {
      forward({ type: "DFMP_REMOVE_PLUGIN", id: payload && payload.id });
    } else if (type === "SET_URLS") {
      forward({ type: "DFMP_SET_URLS", coreBaseUrl: payload && payload.coreBaseUrl, registryUrl: payload && payload.registryUrl });
    } else if (type === "PROBE_CORE") {
      forward({ type: "DFMP_PROBE_CORE", baseUrl: payload && payload.baseUrl });
    } else if (type === "APPLY_CORE") {
      forward({ type: "DFMP_APPLY_CORE", baseUrl: payload && payload.baseUrl, manifest: payload && payload.manifest });
    } else if (type === "CLEAR_CACHE") {
      forward({ type: "DFMP_CLEAR_CACHE" });
    }
  });
})();
