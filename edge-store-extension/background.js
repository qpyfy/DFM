/**
 * SMT DFM ERP Edge Store Extension — Background Service Worker (MV3)
 * Pure local storage manager: zero external network requests, zero remote code.
 */
"use strict";

const PLUGINS_KEY = "dfmp_edge_store_plugins_v2";
const EXT_VERSION = "2.2.6";

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg !== "object") return false;

  if (msg.type === "DFMP_GET_STATE") {
    chrome.storage.local.get([PLUGINS_KEY]).then((data) => {
      const extVer = (() => { try { return chrome.runtime.getManifest().version || EXT_VERSION; } catch { return EXT_VERSION; } })();
      sendResponse({
        ok: true,
        installedPlugins: data[PLUGINS_KEY] || {},
        coreVersion: extVer,
        coreCss: "",
        coreBaseUrl: "",
        registryUrl: ""
      });
    });
    return true;
  }

  if (msg.type === "DFMP_SAVE_PLUGIN") {
    chrome.storage.local.get([PLUGINS_KEY]).then(async (data) => {
      const map = (data[PLUGINS_KEY] && typeof data[PLUGINS_KEY] === "object") ? data[PLUGINS_KEY] : {};
      if (msg.record && msg.record.id) {
        const safeRec = Object.assign({}, msg.record, { code: "__DFMP_STATIC__:" + msg.record.id });
        map[msg.record.id] = safeRec;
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

  if (msg.type === "DFMP_CLEAR_CACHE") {
    chrome.storage.local.remove([PLUGINS_KEY]).then(() => sendResponse({ ok: true }));
    return true;
  }

  return false;
});
