"use strict";

const verBadge = document.getElementById("ver-badge");
const instCount = document.getElementById("inst-count");
const instList = document.getElementById("inst-list");
const statusMsg = document.getElementById("status-msg");
const btnClear = document.getElementById("btn-clear");

function setStatus(text, kind = "") {
  statusMsg.textContent = text;
  statusMsg.className = "status" + (kind ? " " + kind : "");
}

function renderState(res) {
  if (!res || !res.ok) return;
  verBadge.textContent = "Core v" + (res.coreVersion || "1.1.0");
  const plugins = Object.values(res.installedPlugins || {});
  instCount.textContent = `${plugins.length} 个`;
  instList.innerHTML = "";
  if (plugins.length === 0) {
    instList.innerHTML = `<div class="hint">尚未安装功能，请在 ERP 3D 页点击左上角「插件市场」自由勾选安装。</div>`;
    return;
  }
  for (const p of plugins) {
    const row = document.createElement("div");
    row.className = "plugin-item";
    const left = document.createElement("span");
    left.innerHTML = `<b>${p.name || p.id}</b><span class="plugin-ver">v${p.version || "1.0.0"}</span>`;
    const btnDel = document.createElement("button");
    btnDel.textContent = "卸载";
    btnDel.style.cssText = "flex:0 0 auto;height:22px;padding:0 8px;font-size:11px;color:#dc2626;border-color:#fecaca;background:#fef2f2;";
    btnDel.addEventListener("click", () => {
      chrome.runtime.sendMessage({ type: "DFMP_REMOVE_PLUGIN", id: p.id }, () => {
        setStatus(`已卸载「${p.name || p.id}」（刷新 ERP 页生效）`, "ok");
        loadState();
      });
    });
    row.appendChild(left);
    row.appendChild(btnDel);
    instList.appendChild(row);
  }
}

function loadState() {
  chrome.runtime.sendMessage({ type: "DFMP_GET_STATE" }, renderState);
}

btnClear.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "DFMP_CLEAR_CACHE" }, () => {
    setStatus("已清空本地缓存（刷新 ERP 页生效）", "ok");
    loadState();
  });
});

loadState();
