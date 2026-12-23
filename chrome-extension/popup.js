"use strict";

const inpUrl = document.getElementById("inp-url");
const btnProbe = document.getElementById("btn-probe");
const btnClear = document.getElementById("btn-clear");
const btnApplyNow = document.getElementById("btn-apply-now");
const btnSkipNow = document.getElementById("btn-skip-now");
const statusMsg = document.getElementById("status-msg");
const verBadge = document.getElementById("ver-badge");
const updateAlert = document.getElementById("update-alert");
const uaTitle = document.getElementById("ua-title");
const uaLog = document.getElementById("ua-log");

let pendingProbe = null;

function setStatus(text, kind = "") {
  statusMsg.textContent = text;
  statusMsg.className = "status" + (kind ? " " + kind : "");
}

function renderProbeAlert(probe) {
  if (probe && probe.ok && probe.hasUpdate) {
    pendingProbe = probe;
    uaTitle.textContent = `✨ 发现新版本 v${probe.localVersion} → v${probe.remoteVersion}`;
    uaLog.textContent = probe.changelog || "检测到远端新版本，点击「立即更新」即可热同步。";
    updateAlert.classList.add("show");
  } else {
    pendingProbe = null;
    updateAlert.classList.remove("show");
  }
}

chrome.runtime.sendMessage({ type: "DFMP_GET_HOT_CACHE" }, (res) => {
  if (!res || !res.ok) return;
  inpUrl.value = res.baseUrl || "";
  verBadge.textContent = "v" + (res.installedVersion || "1.0.0");
  if (res.lastProbe && res.lastProbe.hasUpdate) {
    renderProbeAlert(res.lastProbe);
  }
  if (res.cache) {
    const cnt = Array.isArray(res.cache.modules) ? res.cache.modules.length : 0;
    setStatus(`当前热更新缓存 v${res.cache.platformVersion}（${cnt} 个模块）`, "ok");
  }
});

btnProbe.addEventListener("click", () => {
  const url = inpUrl.value.trim().replace(/\/+$/, "");
  if (url) chrome.runtime.sendMessage({ type: "DFMP_SET_URL", baseUrl: url });
  setStatus("正在连接 GitHub 检测更新...");
  chrome.runtime.sendMessage({ type: "DFMP_PROBE_UPDATES", baseUrl: url }, (res) => {
    if (!res || !res.ok) {
      setStatus((res && res.message) || "检测更新失败", "err");
      return;
    }
    if (res.hasUpdate) {
      renderProbeAlert(res);
      setStatus(`发现新版本 v${res.remoteVersion}，请点击上方「立即更新」确认`, "ok");
    } else {
      renderProbeAlert(null);
      setStatus(`当前已是最新版本 v${res.localVersion} ✓`, "ok");
    }
  });
});

btnApplyNow.addEventListener("click", () => {
  if (!pendingProbe) return;
  btnApplyNow.disabled = true;
  btnApplyNow.textContent = "更新中...";
  setStatus("正在下载并应用新版本...");
  chrome.runtime.sendMessage({
    type: "DFMP_APPLY_UPDATES",
    baseUrl: pendingProbe.resolvedBaseUrl || inpUrl.value.trim(),
    manifest: pendingProbe.manifest
  }, (res) => {
    btnApplyNow.disabled = false;
    btnApplyNow.textContent = "立即更新";
    if (res && res.ok) {
      verBadge.textContent = "v" + ((res.cache && res.cache.platformVersion) || pendingProbe.remoteVersion);
      renderProbeAlert(null);
      setStatus((res.message || "更新成功") + "（刷新 ERP 页面生效）", "ok");
    } else {
      setStatus((res && res.message) || "更新失败", "err");
    }
  });
});

btnSkipNow.addEventListener("click", () => {
  updateAlert.classList.remove("show");
  setStatus("已暂缓更新，可随时重新点击「检测更新」");
});

btnClear.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "DFMP_CLEAR_HOT_CACHE" }, () => {
    renderProbeAlert(null);
    setStatus("已清除热更新缓存，刷新页面将使用内置模块", "ok");
  });
});
