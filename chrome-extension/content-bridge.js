/**
 * SMT DFM Platform Chrome Extension — ISOLATED World Bridge
 * Connects MAIN world platform runtime to chrome.storage.local & background hot-updater.
 */
(function () {
  "use strict";

  const CHANNEL = "DFMP_EXT_BRIDGE_V1";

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

    if (type === "PROBE_UPDATES") {
      forward({ type: "DFMP_PROBE_UPDATES", baseUrl: payload && payload.baseUrl });
    } else if (type === "APPLY_UPDATES") {
      forward({
        type: "DFMP_APPLY_UPDATES",
        baseUrl: payload && payload.baseUrl,
        manifest: payload && payload.manifest
      });
    } else if (type === "CHECK_UPDATES") {
      forward({ type: "DFMP_CHECK_UPDATES", baseUrl: payload && payload.baseUrl });
    } else if (type === "GET_HOT_CACHE") {
      forward({ type: "DFMP_GET_HOT_CACHE" });
    } else if (type === "SET_URL") {
      forward({ type: "DFMP_SET_URL", baseUrl: payload && payload.baseUrl });
    } else if (type === "CLEAR_HOT_CACHE") {
      forward({ type: "DFMP_CLEAR_HOT_CACHE" });
    }
  });

  // Push any cached hot-updated modules & configured base URL to MAIN world on page load
  chrome.runtime.sendMessage({ type: "DFMP_GET_HOT_CACHE" }, (res) => {
    if (chrome.runtime.lastError || !res || !res.ok) return;
    sendToMain("BOOT_HOT_CACHE", {
      baseUrl: res.baseUrl || "",
      installedVersion: res.installedVersion || "",
      cache: res.cache || null
    });
  });
})();
