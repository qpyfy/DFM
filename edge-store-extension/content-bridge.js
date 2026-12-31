/**
 * SMT DFM ERP Edge Store Extension — ISOLATED World Bridge (MV3)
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

    if (type === "GET_STATE") {
      forward({ type: "DFMP_GET_STATE" });
    } else if (type === "SAVE_PLUGIN") {
      forward({ type: "DFMP_SAVE_PLUGIN", record: payload && payload.record });
    } else if (type === "REMOVE_PLUGIN") {
      forward({ type: "DFMP_REMOVE_PLUGIN", id: payload && payload.id });
    } else if (type === "CLEAR_CACHE") {
      forward({ type: "DFMP_CLEAR_CACHE" });
    } else {
      sendToMain("RESPONSE", { ok: false, message: "Edge 商店安全版仅使用本地内置模块" }, reqId);
    }
  });
})();
