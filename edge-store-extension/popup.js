"use strict";

const verBadge = document.getElementById("ver-badge");
const instCount = document.getElementById("inst-count");
const instList = document.getElementById("inst-list");
const statusMsg = document.getElementById("status-msg");
const btnClear = document.getElementById("btn-clear");

function setStatus(text, kind) {
  statusMsg.textContent = text;
  statusMsg.className = "status" + (kind ? " " + kind : "");
}

function renderState(res) {
  if (!res || !res.ok) return;
  verBadge.textContent = "v" + (res.coreVersion || "2.2.4");
  const plugins = Object.values(res.installedPlugins || {});
  instCount.textContent = plugins.length + " 个";
  instList.textContent = "";
  if (plugins.length === 0) {
    const empty = document.createElement("div");
    empty.className = "hint";
    empty.textContent = "打开 ERP 3D 页面后，可在右侧悬浮条点击「插件市场」自由勾选启用功能。";
    instList.appendChild(empty);
    return;
  }
  for (const p of plugins) {
    const row = document.createElement("div");
    row.className = "plugin-item";
    const left = document.createElement("span");
    const nameEl = document.createElement("b");
    nameEl.textContent = p.name || p.id;
    const verEl = document.createElement("span");
    verEl.className = "plugin-ver";
    verEl.textContent = "v" + (p.version || "1.0.0");
    left.appendChild(nameEl);
    left.appendChild(verEl);

    const btnDel = document.createElement("button");
    btnDel.textContent = "停用";
    btnDel.style.cssText = "flex:0 0 auto;height:22px;padding:0 8px;font-size:11px;color:#dc2626;border-color:#fecaca;background:#fef2f2;";
    btnDel.addEventListener("click", () => {
      chrome.runtime.sendMessage({ type: "DFMP_REMOVE_PLUGIN", id: p.id }, () => {
        setStatus("已停用「" + (p.name || p.id) + "」（刷新 ERP 页生效）", "ok");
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
    setStatus("已重置模块配置（刷新 ERP 页将恢复默认）", "ok");
    loadState();
  });
});

loadState();
