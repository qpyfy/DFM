// ==UserScript==
// @name         SMT DFM ERP 增强插件平台（独立开箱版 + GitHub 自动更新提醒）
// @namespace    https://github.com/qpyfy/DFM
// @version      1.0.1
// @description  嘉立创内网 ERP 3D/2D 视图增强插件平台：开箱内置 2D 多次彩色测量标尺，自动从 GitHub (qpyfy/DFM) 检测更新并弹窗提醒用户是否更新。
// @author       SMT DFM Team
// @match        https://nw.jlcerp.com/*
// @updateURL    https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js
// @downloadURL  https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js
// @run-at       document-start
// @grant        unsafeWindow
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @connect      raw.githubusercontent.com
// @connect      cdn.jsdelivr.net
// @connect      fastly.jsdelivr.net
// @connect      *
// ==/UserScript==

(function () {
  "use strict";

  const DEFAULT_UPDATE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const GITHUB_MIRRORS = [
    "https://raw.githubusercontent.com/qpyfy/DFM/main/src",
    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",
    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"
  ];
  const CACHE_KEY = "dfmp_tm_standalone_hot_cache_v1";
  const URL_KEY = "dfmp_tm_update_base_url";
  const KV_PREFIX = "dfmp_kv_";
  const BUILTIN_VERSION = "1.0.1";
  const pageWin = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;

  const BUILTIN_CSS = "/* SMT DFM ERP Plugin Platform — Namespaced Styles (.dfmp-*) */\n#dfm-platform-root {\n  --dfmp-bg: rgba(15, 23, 42, 0.92);\n  --dfmp-bg-solid: #0f172a;\n  --dfmp-surface: #ffffff;\n  --dfmp-surface-2: #f8fafc;\n  --dfmp-border: rgba(148, 163, 184, 0.28);\n  --dfmp-border-light: #e2e8f0;\n  --dfmp-ink: #f8fafc;\n  --dfmp-ink-muted: #94a3b8;\n  --dfmp-ink-dark: #0f172a;\n  --dfmp-ink-dark-2: #475569;\n  --dfmp-accent: #2563eb;\n  --dfmp-accent-hover: #1d4ed8;\n  --dfmp-ok: #10b981;\n  --dfmp-warn: #f59e0b;\n  --dfmp-err: #ef4444;\n  --dfmp-shadow: 0 10px 30px rgba(2, 6, 23, 0.34);\n  --dfmp-font: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif;\n  --dfmp-mono: Consolas, \"SFMono-Regular\", Menlo, Monaco, monospace;\n  position: fixed;\n  inset: 0;\n  z-index: 99990;\n  pointer-events: none;\n  font-family: var(--dfmp-font);\n  font-size: 12.5px;\n  line-height: 1.4;\n  color: var(--dfmp-ink);\n  -webkit-font-smoothing: antialiased;\n}\n\n#dfm-platform-root *,\n#dfm-platform-root *::before,\n#dfm-platform-root *::after {\n  box-sizing: border-box;\n}\n\n/* ===== Floating Draggable Dock ===== */\n.dfmp-dock {\n  position: fixed;\n  top: 56px;\n  left: 16px;\n  z-index: 99995;\n  pointer-events: auto;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 5px 7px;\n  border-radius: 11px;\n  background: var(--dfmp-bg);\n  border: 1px solid var(--dfmp-border);\n  box-shadow: var(--dfmp-shadow);\n  backdrop-filter: blur(10px);\n  -webkit-backdrop-filter: blur(10px);\n  user-select: none;\n}\n\n.dfmp-dock-handle {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 4px 7px 4px 5px;\n  border-radius: 7px;\n  cursor: grab;\n  color: #e2e8f0;\n  font-weight: 700;\n  font-size: 12px;\n  letter-spacing: 0.2px;\n}\n\n.dfmp-dock-handle:active {\n  cursor: grabbing;\n  background: rgba(255, 255, 255, 0.08);\n}\n\n.dfmp-status-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: var(--dfmp-warn);\n  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.24);\n  flex: 0 0 auto;\n  transition: background 0.2s, box-shadow 0.2s;\n}\n\n.dfmp-status-dot.ready {\n  background: var(--dfmp-ok);\n  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.28);\n}\n\n.dfmp-dock-sep {\n  width: 1px;\n  height: 18px;\n  background: rgba(148, 163, 184, 0.28);\n  margin: 0 2px;\n}\n\n.dfmp-dock-modules {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n\n.dfmp-dock-btn {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 28px;\n  padding: 0 10px;\n  border: 1px solid rgba(148, 163, 184, 0.25);\n  border-radius: 7px;\n  background: rgba(255, 255, 255, 0.06);\n  color: #f1f5f9;\n  font-size: 12px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.1s;\n}\n\n.dfmp-dock-btn:hover {\n  background: rgba(59, 130, 246, 0.25);\n  border-color: rgba(96, 165, 250, 0.7);\n  color: #ffffff;\n}\n\n.dfmp-dock-btn.active {\n  background: var(--dfmp-accent);\n  border-color: #60a5fa;\n  color: #ffffff;\n  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.28);\n}\n\n.dfmp-dock-btn svg {\n  width: 14px;\n  height: 14px;\n  flex: 0 0 auto;\n}\n\n.dfmp-btn-badge {\n  display: none;\n  min-width: 16px;\n  height: 16px;\n  padding: 0 4px;\n  border-radius: 99px;\n  background: #f97316;\n  color: #ffffff;\n  font-size: 10.5px;\n  font-weight: 700;\n  line-height: 16px;\n  text-align: center;\n  font-family: var(--dfmp-mono);\n}\n\n.dfmp-btn-badge.show {\n  display: inline-block;\n}\n\n.dfmp-update-dot {\n  display: none;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: #f97316;\n  box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.35);\n  flex: 0 0 auto;\n}\n\n.dfmp-update-dot.show {\n  display: inline-block;\n  animation: dfmp-pulse 1.6s infinite;\n}\n\n@keyframes dfmp-pulse {\n  0%, 100% { box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.35); }\n  50% { box-shadow: 0 0 0 5px rgba(249, 115, 22, 0.08); }\n}\n\n/* ===== Update Prompt Card (Bottom-Right Non-Blocking Notification) ===== */\n.dfmp-update-card {\n  position: fixed;\n  right: 18px;\n  bottom: 18px;\n  width: 352px;\n  max-width: calc(100vw - 32px);\n  z-index: 99997;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  gap: 9px;\n  padding: 13px 14px;\n  border-radius: 12px;\n  background: #ffffff;\n  color: var(--dfmp-ink-dark);\n  border: 1px solid #bfdbfe;\n  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.28);\n  animation: dfmp-slide-up 0.22s ease;\n}\n\n.dfmp-update-card.open {\n  display: flex;\n}\n\n@keyframes dfmp-slide-up {\n  from { opacity: 0; transform: translateY(14px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n\n.dfmp-uc-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.dfmp-uc-title {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 13.5px;\n  font-weight: 700;\n  color: #0f172a;\n}\n\n.dfmp-uc-ver {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 7px;\n  border-radius: 99px;\n  background: #fff7ed;\n  border: 1px solid #fed7aa;\n  color: #c2410c;\n  font-family: var(--dfmp-mono);\n  font-size: 11px;\n  font-weight: 700;\n}\n\n.dfmp-uc-changelog {\n  font-size: 12px;\n  color: #334155;\n  line-height: 1.5;\n  background: #f8fafc;\n  border: 1px solid #e2e8f0;\n  border-radius: 8px;\n  padding: 8px 10px;\n  max-height: 140px;\n  overflow-y: auto;\n}\n\n.dfmp-uc-change-item {\n  margin-top: 4px;\n  font-size: 11.5px;\n  color: #475569;\n  display: flex;\n  align-items: baseline;\n  gap: 5px;\n}\n\n.dfmp-uc-badge-add {\n  padding: 0 5px;\n  border-radius: 4px;\n  background: #ecfdf5;\n  color: #047857;\n  font-size: 10.5px;\n  font-weight: 700;\n  flex: 0 0 auto;\n}\n\n.dfmp-uc-badge-upd {\n  padding: 0 5px;\n  border-radius: 4px;\n  background: #eff6ff;\n  color: #1d4ed8;\n  font-size: 10.5px;\n  font-weight: 700;\n  flex: 0 0 auto;\n}\n\n.dfmp-uc-actions {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 6px;\n}\n\n.dfmp-uc-link-btn {\n  margin-right: auto;\n  border: none;\n  background: transparent;\n  color: #64748b;\n  font-size: 11.5px;\n  cursor: pointer;\n  padding: 2px 4px;\n  font-family: inherit;\n}\n\n.dfmp-uc-link-btn:hover {\n  color: #0f172a;\n  text-decoration: underline;\n}\n\n.dfmp-mgr-update-banner {\n  display: none;\n  padding: 9px 11px;\n  border-radius: 8px;\n  background: #fff7ed;\n  border: 1px solid #fed7aa;\n  color: #9a3412;\n  font-size: 12px;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.dfmp-mgr-update-banner.show {\n  display: flex;\n}\n\n.dfmp-kbd {\n  font-size: 10px;\n  font-family: var(--dfmp-mono);\n  padding: 0 4px;\n  border-radius: 4px;\n  background: rgba(255, 255, 255, 0.12);\n  color: #cbd5e1;\n  line-height: 15px;\n}\n\n/* ===== Platform Toast ===== */\n.dfmp-toast {\n  position: fixed;\n  bottom: 22px;\n  left: 50%;\n  transform: translateX(-50%) translateY(10px);\n  z-index: 99999;\n  pointer-events: none;\n  opacity: 0;\n  padding: 8px 14px;\n  border-radius: 9px;\n  background: rgba(15, 23, 42, 0.94);\n  border: 1px solid rgba(148, 163, 184, 0.35);\n  color: #f8fafc;\n  font-size: 12.5px;\n  font-weight: 500;\n  box-shadow: var(--dfmp-shadow);\n  transition: opacity 0.18s ease, transform 0.18s ease;\n  max-width: 72vw;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.dfmp-toast.show {\n  opacity: 1;\n  transform: translateX(-50%) translateY(0);\n}\n\n/* ===== Platform Manager Modal ===== */\n.dfmp-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 99998;\n  display: none;\n  align-items: center;\n  justify-content: center;\n  background: rgba(2, 6, 23, 0.48);\n  backdrop-filter: blur(3px);\n  pointer-events: auto;\n}\n\n.dfmp-modal-backdrop.open {\n  display: flex;\n}\n\n.dfmp-modal {\n  width: 540px;\n  max-width: 92vw;\n  max-height: 84vh;\n  display: flex;\n  flex-direction: column;\n  border-radius: 13px;\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink-dark);\n  border: 1px solid var(--dfmp-border-light);\n  box-shadow: 0 24px 60px rgba(2, 6, 23, 0.36);\n  overflow: hidden;\n}\n\n.dfmp-modal-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 13px 16px;\n  background: var(--dfmp-surface-2);\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-modal-title {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 14px;\n  font-weight: 700;\n  color: var(--dfmp-ink-dark);\n}\n\n.dfmp-tag {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 7px;\n  border-radius: 99px;\n  font-size: 11px;\n  font-weight: 600;\n  background: #eff6ff;\n  color: #1d4ed8;\n  border: 1px solid #bfdbfe;\n}\n\n.dfmp-close-btn {\n  width: 26px;\n  height: 26px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: #64748b;\n  font-size: 15px;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.dfmp-close-btn:hover {\n  background: #e2e8f0;\n  color: #0f172a;\n}\n\n.dfmp-modal-body {\n  padding: 14px 16px;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n}\n\n.dfmp-section-title {\n  font-size: 12px;\n  font-weight: 700;\n  color: #334155;\n  margin-bottom: 7px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\n.dfmp-module-list {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.dfmp-module-item {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 10px 12px;\n  border-radius: 9px;\n  border: 1px solid var(--dfmp-border-light);\n  background: #ffffff;\n}\n\n.dfmp-module-name {\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink-dark);\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dfmp-module-ver {\n  font-family: var(--dfmp-mono);\n  font-size: 11px;\n  color: #64748b;\n  font-weight: 500;\n}\n\n.dfmp-module-desc {\n  margin-top: 3px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-dark-2);\n}\n\n.dfmp-switch {\n  position: relative;\n  display: inline-block;\n  width: 38px;\n  height: 21px;\n  flex: 0 0 auto;\n  margin-top: 2px;\n}\n\n.dfmp-switch input {\n  opacity: 0;\n  width: 0;\n  height: 0;\n}\n\n.dfmp-switch-slider {\n  position: absolute;\n  inset: 0;\n  cursor: pointer;\n  background: #cbd5e1;\n  border-radius: 99px;\n  transition: background 0.18s;\n}\n\n.dfmp-switch-slider::before {\n  content: \"\";\n  position: absolute;\n  width: 15px;\n  height: 15px;\n  left: 3px;\n  top: 3px;\n  border-radius: 50%;\n  background: #ffffff;\n  transition: transform 0.18s;\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);\n}\n\n.dfmp-switch input:checked + .dfmp-switch-slider {\n  background: var(--dfmp-accent);\n}\n\n.dfmp-switch input:checked + .dfmp-switch-slider::before {\n  transform: translateX(17px);\n}\n\n.dfmp-update-box {\n  padding: 11px 12px;\n  border-radius: 9px;\n  background: var(--dfmp-surface-2);\n  border: 1px solid var(--dfmp-border-light);\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.dfmp-input-row {\n  display: flex;\n  gap: 6px;\n}\n\n.dfmp-input {\n  flex: 1 1 auto;\n  height: 31px;\n  padding: 0 10px;\n  border: 1px solid #cbd5e1;\n  border-radius: 7px;\n  background: #ffffff;\n  color: var(--dfmp-ink-dark);\n  font-size: 12px;\n  font-family: var(--dfmp-mono);\n  outline: none;\n}\n\n.dfmp-input:focus {\n  border-color: var(--dfmp-accent);\n  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.14);\n}\n\n.dfmp-btn {\n  height: 31px;\n  padding: 0 12px;\n  border-radius: 7px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  color: #1e293b;\n  font-size: 12px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.dfmp-btn:hover {\n  background: #f1f5f9;\n  border-color: #94a3b8;\n}\n\n.dfmp-btn.primary {\n  background: var(--dfmp-accent);\n  border-color: var(--dfmp-accent);\n  color: #ffffff;\n}\n\n.dfmp-btn.primary:hover {\n  background: var(--dfmp-accent-hover);\n}\n\n.dfmp-update-msg {\n  font-size: 11.5px;\n  color: #475569;\n  min-height: 16px;\n}\n\n.dfmp-update-msg.ok { color: #059669; }\n.dfmp-update-msg.err { color: #dc2626; }\n\n.dfmp-modal-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 10px 16px;\n  background: var(--dfmp-surface-2);\n  border-top: 1px solid var(--dfmp-border-light);\n  font-size: 11.5px;\n  color: #64748b;\n}\n\n/* ===== Measure Module Overlay & Controls ===== */\n.dfmp-measure-svg {\n  position: fixed;\n  z-index: 99991;\n  pointer-events: none;\n  display: none;\n  overflow: hidden;\n  transform: translateZ(0);\n}\n\n.dfmp-measure-svg.open {\n  display: block;\n}\n\n.dfmp-measure-hud {\n  position: fixed;\n  top: 100px;\n  left: 16px;\n  z-index: 99994;\n  pointer-events: auto;\n  display: none;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  max-width: calc(100vw - 32px);\n  padding: 6px 10px;\n  border-radius: 10px;\n  background: rgba(15, 23, 42, 0.93);\n  border: 1px solid rgba(148, 163, 184, 0.3);\n  box-shadow: var(--dfmp-shadow);\n  backdrop-filter: blur(10px);\n  -webkit-backdrop-filter: blur(10px);\n  color: #f8fafc;\n  font-size: 12px;\n  user-select: none;\n}\n\n.dfmp-measure-hud.open {\n  display: flex;\n}\n\n.dfmp-m-title {\n  font-weight: 700;\n  color: #fb923c;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n\n.dfmp-m-swatch {\n  width: 9px;\n  height: 9px;\n  border-radius: 50%;\n  display: inline-block;\n  border: 1.5px solid #ffffff;\n}\n\n.dfmp-m-readout {\n  font-family: var(--dfmp-mono);\n  font-size: 12px;\n  color: #e2e8f0;\n  white-space: nowrap;\n}\n\n.dfmp-m-val {\n  color: #ffffff;\n  font-weight: 700;\n}\n\n.dfmp-m-snap {\n  display: none;\n  padding: 1px 6px;\n  border-radius: 4px;\n  font-size: 11px;\n  font-weight: 700;\n}\n\n.dfmp-m-snap.show { display: inline-block; }\n.dfmp-m-snap.snap-h { background: rgba(16, 185, 129, 0.25); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.55); }\n.dfmp-m-snap.snap-v { background: rgba(14, 165, 233, 0.25); color: #7dd3fc; border: 1px solid rgba(14, 165, 233, 0.55); }\n.dfmp-m-snap.snap-d { background: rgba(168, 85, 247, 0.25); color: #d8b4fe; border: 1px solid rgba(168, 85, 247, 0.55); }\n\n.dfmp-m-btn {\n  height: 24px;\n  padding: 0 8px;\n  border-radius: 5px;\n  border: 1px solid rgba(148, 163, 184, 0.34);\n  background: rgba(255, 255, 255, 0.07);\n  color: #e2e8f0;\n  font-size: 11.5px;\n  font-family: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.dfmp-m-btn:hover {\n  border-color: #60a5fa;\n  color: #ffffff;\n  background: rgba(37, 99, 235, 0.34);\n}\n\n.dfmp-m-btn.active {\n  background: #10b981;\n  border-color: #10b981;\n  color: #ffffff;\n  font-weight: 600;\n}\n\n.dfmp-m-btn.ruler-on {\n  background: #2563eb;\n  border-color: #3b82f6;\n  color: #ffffff;\n  font-weight: 600;\n}\n\n.dfmp-m-btn.danger:hover {\n  background: rgba(239, 68, 68, 0.35);\n  border-color: #f87171;\n}\n\n/* Multi-Measurement Records Floating Panel */\n.dfmp-measure-list-card {\n  position: fixed;\n  top: 148px;\n  left: 16px;\n  width: 318px;\n  max-height: 46vh;\n  z-index: 99993;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  border-radius: 10px;\n  background: rgba(15, 23, 42, 0.91);\n  border: 1px solid rgba(148, 163, 184, 0.28);\n  box-shadow: var(--dfmp-shadow);\n  backdrop-filter: blur(10px);\n  -webkit-backdrop-filter: blur(10px);\n  overflow: hidden;\n  user-select: none;\n}\n\n.dfmp-measure-list-card.open {\n  display: flex;\n}\n\n.dfmp-ml-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 7px 10px;\n  background: rgba(255, 255, 255, 0.05);\n  border-bottom: 1px solid rgba(148, 163, 184, 0.18);\n  font-size: 11.5px;\n  font-weight: 700;\n  color: #e2e8f0;\n}\n\n.dfmp-ml-head-actions {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.dfmp-ml-body {\n  overflow-y: auto;\n  padding: 6px;\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.dfmp-ml-body.collapsed {\n  display: none;\n}\n\n.dfmp-ml-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  padding: 6px 8px;\n  border-radius: 7px;\n  background: rgba(255, 255, 255, 0.05);\n  border: 1px solid rgba(148, 163, 184, 0.18);\n  transition: background 0.14s, border-color 0.14s;\n}\n\n.dfmp-ml-row:hover {\n  background: rgba(255, 255, 255, 0.11);\n  border-color: rgba(255, 255, 255, 0.35);\n}\n\n.dfmp-ml-left {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n}\n\n.dfmp-ml-idx {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 24px;\n  height: 20px;\n  padding: 0 5px;\n  border-radius: 5px;\n  font-family: var(--dfmp-mono);\n  font-size: 11px;\n  font-weight: 700;\n  color: #ffffff;\n  flex: 0 0 auto;\n}\n\n.dfmp-ml-info {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n\n.dfmp-ml-dist {\n  font-family: var(--dfmp-mono);\n  font-size: 12.5px;\n  font-weight: 700;\n  color: #ffffff;\n  white-space: nowrap;\n}\n\n.dfmp-ml-sub {\n  font-family: var(--dfmp-mono);\n  font-size: 10.5px;\n  color: #94a3b8;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.dfmp-ml-ops {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  flex: 0 0 auto;\n}\n\n.dfmp-ml-icon-btn {\n  width: 22px;\n  height: 22px;\n  border-radius: 5px;\n  border: 1px solid transparent;\n  background: rgba(255, 255, 255, 0.06);\n  color: #cbd5e1;\n  font-size: 11px;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.dfmp-ml-icon-btn:hover {\n  background: rgba(59, 130, 246, 0.32);\n  color: #ffffff;\n}\n\n.dfmp-ml-icon-btn.del:hover {\n  background: rgba(239, 68, 68, 0.38);\n  color: #ffffff;\n}\n";

  function normalizeBaseUrl(raw) {
    let s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    const m = s.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/tree\/([^/]+)(?:\/(.*))?)?$/i);
    if (m) {
      const sub = (m[4] || "src").replace(/^\/+|\/+$/g, "");
      return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3] || "main"}/${sub}`;
    }
    return s;
  }

  function getUpdateBaseUrl() {
    const saved = GM_getValue(URL_KEY, "");
    return normalizeBaseUrl(saved || DEFAULT_UPDATE_BASE_URL);
  }

  function buildCandidateBases(baseUrl) {
    const primary = normalizeBaseUrl(baseUrl || getUpdateBaseUrl());
    const list = [];
    if (primary) list.push(primary);
    if (primary === DEFAULT_UPDATE_BASE_URL || primary.includes("qpyfy/DFM")) {
      for (const m of GITHUB_MIRRORS) {
        if (!list.includes(m)) list.push(m);
      }
    }
    return list;
  }

  function gmFetchText(url, timeoutMs = 8000) {
    return new Promise((resolve, reject) => {
      const sep = url.includes("?") ? "&" : "?";
      GM_xmlhttpRequest({
        method: "GET",
        url: `${url}${sep}_ts=${Date.now()}`,
        timeout: timeoutMs,
        onload(resp) {
          if (resp.status >= 200 && resp.status < 300) resolve(resp.responseText);
          else reject(new Error(`HTTP ${resp.status} (${url})`));
        },
        onerror() { reject(new Error(`网络错误 (${url})`)); },
        ontimeout() { reject(new Error(`请求超时 (${url})`)); }
      });
    });
  }

  async function probeManifestWithFallback(baseUrl) {
    const bases = buildCandidateBases(baseUrl);
    let lastErr = null;
    for (const b of bases) {
      try {
        const text = await gmFetchText(`${b}/manifest.json`, 7000);
        const manifest = JSON.parse(text);
        return { ok: true, manifest, resolvedBaseUrl: b };
      } catch (err) {
        lastErr = err;
      }
    }
    return { ok: false, message: `无法连接更新源：${lastErr && lastErr.message ? lastErr.message : "请检查网络"}` };
  }

  function injectCss(cssText) {
    if (!cssText) return;
    pageWin.__DFM_PLATFORM_CSS__ = cssText;
    const apply = () => {
      let st = document.getElementById("dfmp-core-style");
      if (!st) {
        st = document.createElement("style");
        st.id = "dfmp-core-style";
        (document.head || document.documentElement).appendChild(st);
      }
      st.textContent = cssText;
    };
    if (document.head || document.documentElement) apply();
    else document.addEventListener("DOMContentLoaded", apply, { once: true });
  }

  function execInPage(code, label) {
    try {
      const fn = new Function("window", `${code}\n//# sourceURL=dfmp://${label}`);
      fn(pageWin);
      return true;
    } catch (err) {
      console.error(`[DFMP] Module exec error (${label}):`, err);
      return false;
    }
  }

  async function applyHotUpdates(baseUrl, preloadedManifest) {
    let manifest = preloadedManifest;
    let resolvedBase = normalizeBaseUrl(baseUrl || getUpdateBaseUrl());
    if (!manifest) {
      const probed = await probeManifestWithFallback(resolvedBase);
      if (!probed.ok) return probed;
      manifest = probed.manifest;
      resolvedBase = probed.resolvedBaseUrl;
    }
    const css = manifest.core && manifest.core.css
      ? await gmFetchText(`${resolvedBase}/${String(manifest.core.css).replace(/^\/+/, "")}`, 12000).catch(() => "")
      : "";
    const mods = [];
    for (const m of (manifest.modules || [])) {
      if (!m || !m.id || !m.entry) continue;
      const code = await gmFetchText(`${resolvedBase}/${String(m.entry).replace(/^\/+/, "")}`, 12000);
      mods.push({ id: m.id, name: m.name || m.id, version: m.version || "1.0.0", code });
    }
    const payload = {
      baseUrl: resolvedBase,
      platformVersion: manifest.platformVersion || BUILTIN_VERSION,
      updatedAt: new Date().toISOString(),
      css,
      modules: mods
    };
    GM_setValue(CACHE_KEY, payload);
    GM_setValue(KV_PREFIX + "installed_platform_version", payload.platformVersion);
    if (css) injectCss(css);
    for (const m of mods) execInPage(m.code, `hot/${m.id}.js`);
    const names = mods.map((x) => `${x.id}@${x.version}`).join(", ");
    return { ok: true, message: `已更新至 v${payload.platformVersion}（${mods.length} 个模块：${names}）` };
  }

  pageWin.__DFM_PLATFORM_HOST__ = {
    mode: "tampermonkey-standalone",
    modeLabel: "油猴独立版",
    defaultUpdateBaseUrl: DEFAULT_UPDATE_BASE_URL,
    getInstalledVersion() {
      const c = GM_getValue(CACHE_KEY, null);
      return (c && c.platformVersion) || BUILTIN_VERSION;
    },
    storageGet(key, fallback) { return GM_getValue(KV_PREFIX + key, fallback); },
    storageSet(key, val) { GM_setValue(KV_PREFIX + key, val); },
    setUpdateBaseUrl(url) { GM_setValue(URL_KEY, normalizeBaseUrl(url)); },
    async probeUpdates(baseUrl) { return await probeManifestWithFallback(baseUrl); },
    async applyUpdates(baseUrl, manifest) { return await applyHotUpdates(baseUrl, manifest); },
    async checkUpdates(baseUrl) { return await applyHotUpdates(baseUrl, null); },
    async clearHotCache() { GM_deleteValue(CACHE_KEY); return { ok: true }; }
  };

  if (typeof GM_registerMenuCommand === "function") {
    GM_registerMenuCommand("🔍 检测 GitHub 新版本更新", () => {
      if (pageWin.DFMPlatform && typeof pageWin.DFMPlatform.probeForUpdates === "function") {
        pageWin.DFMPlatform.probeForUpdates({ silent: false, forceShowPrompt: true });
      }
    });
    GM_registerMenuCommand("🧩 打开插件平台管理", () => {
      pageWin.DFMPlatform && pageWin.DFMPlatform.openManager && pageWin.DFMPlatform.openManager();
    });
  }

  injectCss(BUILTIN_CSS);

  // Run bundled platform core + built-in modules in page MAIN window context
  (function (window) {
/**
 * SMT DFM ERP Modular Plugin Platform — Core Runtime (v1.0.0)
 * Runs in page MAIN world (via Tampermonkey or Chrome Extension MV3).
 * Non-invasively hooks window._MSG_BUS_ & #smt-engine-canvas on nw.jlcerp.com.
 */
(function (global) {
  "use strict";

  const CORE_VERSION = "1.0.1";
  const DEFAULT_GITHUB_UPDATE_BASE = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const STORAGE_PREFIX = "dfmp_v1_";
  const MM_TO_MIL = 1 / 0.0254;

  function normalizeUpdateBaseUrl(raw) {
    let s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    // Auto-convert GitHub repo URL (e.g. https://github.com/qpyfy/DFM.git) -> raw src URL
    const ghMatch = s.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/tree\/([^/]+)(?:\/(.*))?)?$/i);
    if (ghMatch) {
      const owner = ghMatch[1];
      const repo = ghMatch[2];
      const branch = ghMatch[3] || "main";
      const sub = (ghMatch[4] || "src").replace(/^\/+|\/+$/g, "");
      return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${sub}`;
    }
    return s;
  }

  function compareSemver(a, b) {
    const pa = String(a || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length, 3);
    for (let i = 0; i < len; i++) {
      const va = pa[i] || 0;
      const vb = pb[i] || 0;
      if (va > vb) return 1;
      if (va < vb) return -1;
    }
    return 0;
  }

  // Prevent double initialization if hot-reloaded or injected twice
  if (global.DFMPlatform && global.DFMPlatform.__initialized) {
    if (typeof global.DFMPlatform.__onReentry === "function") {
      global.DFMPlatform.__onReentry();
    }
    return;
  }

  /* =========================================================================
   * 1. Storage & Host Bridge Abstraction (Tampermonkey / Chrome Ext / Local)
   * ========================================================================= */
  function getHost() {
    return global.__DFM_PLATFORM_HOST__ || {
      mode: "standalone-page",
      version: CORE_VERSION,
      defaultUpdateBaseUrl: "",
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
      async fetchText(url) {
        const resp = await fetch(url, { cache: "no-store" });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return await resp.text();
      },
      async checkUpdates() {
        return { ok: false, message: "当前运行模式未配置远程热更新代理" };
      },
      async clearHotCache() {
        return { ok: true };
      }
    };
  }

  function storageGet(key, fallback) {
    try {
      const h = getHost();
      const v = h.storageGet ? h.storageGet(key, fallback) : fallback;
      return v === undefined ? fallback : v;
    } catch {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      const h = getHost();
      if (h.storageSet) h.storageSet(key, value);
    } catch {}
  }

  /* =========================================================================
   * 2. Lightweight Internal Event Bus
   * ========================================================================= */
  class MiniEmitter {
    constructor() {
      this._map = new Map();
    }
    on(evt, fn) {
      if (!this._map.has(evt)) this._map.set(evt, new Set());
      this._map.get(evt).add(fn);
      return () => this.off(evt, fn);
    }
    off(evt, fn) {
      const s = this._map.get(evt);
      if (s) s.delete(fn);
    }
    emit(evt, payload) {
      const s = this._map.get(evt);
      if (!s) return;
      for (const fn of Array.from(s)) {
        try { fn(payload); } catch (err) { console.error("[DFMP] listener error:", evt, err); }
      }
    }
  }

  /* =========================================================================
   * 3. ERP Engine Bridge (Non-Invasive Hook onto window._MSG_BUS_ & Canvas)
   * ========================================================================= */
  class ERPBridge {
    constructor(emitter) {
      this.emitter = emitter;
      this.bus = null;
      this.canvasEl = null;
      this.cameraId = null; // Auto-detected: "default" on ERP, "main" on offline viewer
      this.isTopView = true;
      this.is2DHint = null;
      this.lastCameraScale = 0.15;
      this.lastCursorMm = null; // { x, y, mouseX, mouseY }
      this.engineReady = false;
      this._busHooked = false;
      this._busSubscribed = false;
      this._pendingSubs = [];
      this._canvasObserver = null;
      this._pollTimer = 0;

      // Passively captured order payload references for future modules (DFM/Probe/Stencil)
      this.captured = {
        webText: null,
        blobText: null,
        orderCode: ""
      };

      this._extractOrderFromUrl();
      this._installBusTrap();
      this._watchCanvas();
    }

    _extractOrderFromUrl() {
      try {
        const sp = new URLSearchParams(location.search);
        this.captured.orderCode = sp.get("smtOrderCode") || sp.get("order") || "";
      } catch {}
    }

    _installBusTrap() {
      if (global._MSG_BUS_ && typeof global._MSG_BUS_.rpcCall === "function") {
        this._attachBus(global._MSG_BUS_);
        return;
      }
      // Trap window._MSG_BUS_ assignment at document-start
      let internalBus = global._MSG_BUS_;
      try {
        const desc = Object.getOwnPropertyDescriptor(global, "_MSG_BUS_");
        if (!desc || desc.configurable) {
          const self = this;
          Object.defineProperty(global, "_MSG_BUS_", {
            configurable: true,
            enumerable: true,
            get() {
              return internalBus;
            },
            set(val) {
              internalBus = val;
              if (val && typeof val.rpcCall === "function") {
                setTimeout(() => self._attachBus(val), 0);
              }
            }
          });
        }
      } catch {}

      // Backup polling in case _MSG_BUS_ is set via a non-trapped path
      this._pollTimer = setInterval(() => {
        if (global._MSG_BUS_ && typeof global._MSG_BUS_.rpcCall === "function") {
          this._attachBus(global._MSG_BUS_);
        }
        if (!this.canvasEl || !document.contains(this.canvasEl)) {
          this._findCanvas();
        }
        if (this.bus && this.canvasEl && document.contains(this.canvasEl)) {
          this._checkReady();
        }
      }, 400);
    }

    _attachBus(bus) {
      if (!bus || this.bus === bus) return;
      this.bus = bus;

      // Wrap rpcCall once to passively track cameraId / 2D-3D / side / web.json
      if (!bus.__dfmpWrapped && typeof bus.rpcCall === "function") {
        const origRpc = bus.rpcCall.bind(bus);
        const self = this;
        bus.rpcCall = function dfmpWrappedRpcCall(...args) {
          const topic = args[0];
          const payload = args[1];
          try {
            if (topic === "/engine/camera/add" && Array.isArray(payload) && payload[0]) {
              self.cameraId = String(payload[0]);
            } else if (topic === "/engine/camera/changeChecked" && typeof payload === "string") {
              self.cameraId = payload;
            } else if (topic === "/engine/camera/set2DType" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              if (typeof payload[1] === "boolean") self.isTopView = payload[1];
              self.is2DHint = true;
              self.emitter.emit("camera:mode", { is2D: true, isTopView: self.isTopView });
            } else if (topic === "/engine/camera/set3DType" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              self.is2DHint = false;
              self.emitter.emit("camera:mode", { is2D: false, isTopView: self.isTopView });
            } else if (topic === "/engine/camera/setDirect" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              if (typeof payload[1] === "boolean") self.isTopView = payload[1];
              self.emitter.emit("camera:side", { isTopView: self.isTopView });
            } else if (topic === "/engine/loadData" && Array.isArray(payload) && typeof payload[0] === "string") {
              self.captured.webText = payload[0];
              self.emitter.emit("data:web", { length: payload[0].length });
            } else if (topic === "/engine/layer/loadBlob" && typeof payload === "string") {
              self.captured.blobText = payload;
            }
          } catch {}
          return origRpc(...args);
        };
        bus.__dfmpWrapped = true;
      }

      if (!this._busSubscribed && typeof bus.subscribe === "function") {
        this._busSubscribed = true;

        bus.subscribe("/engine/mouse/moved", (ev) => {
          if (!ev || !Number.isFinite(ev.pcbX) || !Number.isFinite(ev.pcbY)) return;
          this.lastCursorMm = {
            x: ev.pcbX * 0.0254,
            y: ev.pcbY * 0.0254,
            mouseX: ev.mouseX,
            mouseY: ev.mouseY
          };
          this.emitter.emit("engine:mouseMoved", this.lastCursorMm);
        });

        bus.subscribe("/engine/camera/update", (ev) => {
          if (ev) {
            if (ev.id && !this.cameraId) this.cameraId = String(ev.id);
            if (Number.isFinite(ev.scale) && ev.scale > 0) this.lastCameraScale = ev.scale;
          }
          this.emitter.emit("engine:cameraUpdate", ev || {});
        });

        bus.subscribe("/engine/camera/changeDirect", (isFront) => {
          if (typeof isFront === "boolean") {
            this.isTopView = isFront;
            this.emitter.emit("camera:side", { isTopView: isFront });
          }
        });

        // Flush any module subscriptions queued before bus existed
        for (const item of this._pendingSubs) {
          try { bus.subscribe(item.topic, item.fn); } catch {}
        }
        this._pendingSubs = [];
      }

      this._findCanvas();
      this._checkReady();
    }

    _watchCanvas() {
      const tryAttach = () => {
        if (this._findCanvas()) {
          this._checkReady();
        }
      };

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", tryAttach, { once: true });
      } else {
        tryAttach();
      }

      const startObserver = () => {
        if (!document.body || this._canvasObserver) return;
        this._canvasObserver = new MutationObserver(() => {
          if (!this.canvasEl || !document.contains(this.canvasEl)) {
            if (this._findCanvas()) {
              this._checkReady();
              this.emitter.emit("engine:canvasChanged", this.canvasEl);
            }
          }
        });
        this._canvasObserver.observe(document.body, { childList: true, subtree: true });
      };

      if (document.body) startObserver();
      else document.addEventListener("DOMContentLoaded", startObserver, { once: true });
    }

    _findCanvas() {
      const byId = document.getElementById("smt-engine-canvas");
      if (byId && byId.tagName === "CANVAS") {
        const changed = this.canvasEl !== byId;
        this.canvasEl = byId;
        if (changed) this.emitter.emit("engine:canvasChanged", byId);
        return true;
      }
      // Fallback: largest visible WebGL canvas on page
      const canvases = Array.from(document.querySelectorAll("canvas"));
      let best = null;
      let bestArea = 0;
      for (const c of canvases) {
        const r = c.getBoundingClientRect();
        const area = r.width * r.height;
        if (area > bestArea && r.width > 200 && r.height > 150) {
          bestArea = area;
          best = c;
        }
      }
      if (best) {
        const changed = this.canvasEl !== best;
        this.canvasEl = best;
        if (changed) this.emitter.emit("engine:canvasChanged", best);
        return true;
      }
      return false;
    }

    _checkReady() {
      const ready = Boolean(this.bus && this.canvasEl && document.contains(this.canvasEl));
      if (ready && !this.engineReady) {
        this.engineReady = true;
        this.emitter.emit("engine:ready", { bridge: this });
      }
    }

    getCanvas() {
      if (!this.canvasEl || !document.contains(this.canvasEl)) {
        this._findCanvas();
      }
      return this.canvasEl;
    }

    async rpc(topic, payload, timeoutMs = 2500) {
      if (!this.bus) throw new Error("3D 引擎消息总线尚未就绪");
      // Guard against ERP MessageBus rpcService lacking try/catch (throwing hangs Promise forever!)
      let timer = 0;
      const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`RPC timeout (${timeoutMs}ms): ${topic}`)), timeoutMs);
      });
      try {
        const res = await Promise.race([
          Promise.resolve(this.bus.rpcCall(topic, payload)),
          timeoutPromise
        ]);
        return res && typeof res === "object" && "message" in res ? res.message : res;
      } finally {
        clearTimeout(timer);
      }
    }

    subscribe(topic, fn) {
      if (this.bus && typeof this.bus.subscribe === "function") {
        this.bus.subscribe(topic, fn);
      } else {
        this._pendingSubs.push({ topic, fn });
      }
    }

    async resolveCameraId() {
      if (this.cameraId) return this.cameraId;
      // Probe common camera IDs used by JLC ERP ("default") and offline viewer ("main_cam" / "main")
      const candidates = ["default", "main_cam", "main", "0", "camera"];
      for (const id of candidates) {
        try {
          const bb = await this.rpc("/engine/camera/getBBox", id, 260);
          if (bb && Number.isFinite(bb.minX)) {
            this.cameraId = id;
            return id;
          }
        } catch (err) {
          const msg = String(err && err.message ? err.message : err);
          if (msg.includes("is2D")) {
            this.cameraId = id;
            return id;
          }
        }
      }
      // On JLC ERP, default camera ID is "default" (may currently be in 3D mode where getBBox throws silently)
      this.cameraId = "default";
      return this.cameraId;
    }

    async get2DCameraBBox() {
      const camId = await this.resolveCameraId();
      try {
        const bb = await this.rpc("/engine/camera/getBBox", camId, 320);
        if (bb && Number.isFinite(bb.minX) && bb.maxX !== bb.minX && bb.maxY !== bb.minY) {
          this.is2DHint = true;
          return bb;
        }
        return null;
      } catch {
        this.is2DHint = false;
        return null;
      }
    }

    async ensure2DMode() {
      // If we already know camera is in 3D mode, switch directly to 2D without waiting for getBBox timeout!
      if (this.is2DHint !== false) {
        const existing = await this.get2DCameraBBox();
        if (existing) return { switched: false, bbox: existing };
      }

      const camId = await this.resolveCameraId();
      await this.rpc("/engine/camera/set2DType", [camId, this.isTopView], 1000).catch(() => {});
      await this.rpc("/engine/camera/adapt", camId, 1000).catch(() => {});
      await this.rpc("/engine/camera/setNeedRender", [camId, true], 800).catch(() => {});
      await new Promise((r) => setTimeout(r, 80));
      let bb = await this.get2DCameraBBox();

      // If cameraId was guessed wrong (e.g., offline viewer uses "main_cam"), retry fallback IDs
      if (!bb) {
        for (const altId of ["default", "main_cam", "main"]) {
          if (altId === camId) continue;
          await this.rpc("/engine/camera/set2DType", [altId, this.isTopView], 600).catch(() => {});
          await this.rpc("/engine/camera/setNeedRender", [altId, true], 500).catch(() => {});
          await new Promise((r) => setTimeout(r, 50));
          const altBb = await this.rpc("/engine/camera/getBBox", altId, 300).catch(() => null);
          if (altBb && Number.isFinite(altBb.minX) && altBb.maxX !== altBb.minX) {
            this.cameraId = altId;
            this.is2DHint = true;
            bb = altBb;
            break;
          }
        }
      }
      return { switched: true, bbox: bb };
    }

    async requestRender() {
      const camId = await this.resolveCameraId();
      await this.rpc("/engine/camera/setNeedRender", [camId, true], 800).catch(() => {});
    }
  }

  /* =========================================================================
   * 4. Platform Core Shell & Module Registry
   * ========================================================================= */
  class DFMPlatformRuntime {
    constructor() {
      this.version = CORE_VERSION;
      this.mmToMil = MM_TO_MIL;
      this.bus = new MiniEmitter();
      this.bridge = new ERPBridge(this.bus);
      this.modules = new Map(); // id -> { def, enabled, instance, btnEl, badgeEl }
      this.rootEl = null;
      this.dockEl = null;
      this.dockModulesEl = null;
      this.statusDotEl = null;
      this.updateDotEl = null;
      this.updateCardEl = null;
      this.toastEl = null;
      this.modalEl = null;
      this.toastTimer = 0;
      this.pendingUpdate = null;
      this._autoCheckScheduled = false;
      this.__initialized = true;

      this._disabledMap = storageGet("disabled_modules", {});
      this._uiReady = false;

      this._initUIWhenDomReady();
      this._bindGlobalShortcuts();
    }

    _initUIWhenDomReady() {
      const isDfmUrl = /dfm|render_preview/i.test(location.href);
      const mount = () => {
        if (this._uiReady) return;
        if (!document.body) return;
        // On non-DFM pages (e.g. main ERP portal outside the 3D iframe), stay invisible until engine appears!
        if (!isDfmUrl && !this.bridge.engineReady && !document.getElementById("smt-engine-canvas") && !global._MSG_BUS_) {
          return;
        }
        this._uiReady = true;
        this._ensureStyles();
        this._createShellDom();
        this._mountAllRegisteredModules();
        this._updateEngineDot();
        this._scheduleAutoUpdateCheck();
      };
      if (document.body) mount();
      else document.addEventListener("DOMContentLoaded", mount, { once: true });

      this.bus.on("engine:ready", () => {
        if (!this._uiReady) mount();
        this._updateEngineDot();
      });
      this.bus.on("engine:canvasChanged", () => {
        if (!this._uiReady) mount();
      });
    }

    _ensureStyles() {
      if (document.getElementById("dfmp-core-style")) return;
      if (global.__DFM_PLATFORM_CSS__) {
        const st = document.createElement("style");
        st.id = "dfmp-core-style";
        st.textContent = global.__DFM_PLATFORM_CSS__;
        (document.head || document.documentElement).appendChild(st);
      }
    }

    _createShellDom() {
      let root = document.getElementById("dfm-platform-root");
      if (!root) {
        root = document.createElement("div");
        root.id = "dfm-platform-root";
        document.body.appendChild(root);
      }
      this.rootEl = root;

      // Floating draggable dock
      const dock = document.createElement("div");
      dock.className = "dfmp-dock";
      dock.innerHTML = `
        <div class="dfmp-dock-handle" title="按住拖动工具条位置">
          <span class="dfmp-status-dot" id="dfmp-status-dot"></span>
          <span>DFM 工具</span>
        </div>
        <span class="dfmp-dock-sep"></span>
        <div class="dfmp-dock-modules" id="dfmp-dock-modules"></div>
        <span class="dfmp-dock-sep"></span>
        <button class="dfmp-dock-btn" id="dfmp-btn-manager" title="插件平台管理 & 热更新设置">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1"></rect>
            <rect x="14" y="3" width="7" height="7" rx="1"></rect>
            <rect x="14" y="14" width="7" height="7" rx="1"></rect>
            <rect x="3" y="14" width="7" height="7" rx="1"></rect>
          </svg>
          <span>插件</span>
          <span class="dfmp-update-dot" id="dfmp-update-dot" title="发现新版本可更新"></span>
        </button>
      `;
      root.appendChild(dock);
      this.dockEl = dock;
      this.dockModulesEl = dock.querySelector("#dfmp-dock-modules");
      this.statusDotEl = dock.querySelector("#dfmp-status-dot");
      this.updateDotEl = dock.querySelector("#dfmp-update-dot");

      // Restore saved dock position
      const savedPos = storageGet("dock_pos", null);
      if (savedPos && Number.isFinite(savedPos.left) && Number.isFinite(savedPos.top)) {
        const maxLeft = Math.max(8, window.innerWidth - 180);
        const maxTop = Math.max(8, window.innerHeight - 60);
        dock.style.left = Math.min(maxLeft, Math.max(8, savedPos.left)) + "px";
        dock.style.top = Math.min(maxTop, Math.max(8, savedPos.top)) + "px";
      }
      this._makeDraggable(dock, dock.querySelector(".dfmp-dock-handle"));

      // Toast
      const toast = document.createElement("div");
      toast.className = "dfmp-toast";
      root.appendChild(toast);
      this.toastEl = toast;

      // Update Prompt Card (non-blocking bottom-right confirmation dialog)
      const updateCard = document.createElement("div");
      updateCard.className = "dfmp-update-card";
      updateCard.innerHTML = `
        <div class="dfmp-uc-head">
          <div class="dfmp-uc-title">
            <span>✨ 发现插件新版本</span>
            <span class="dfmp-uc-ver" id="dfmp-uc-ver">v1.0.0</span>
          </div>
          <button class="dfmp-close-btn" id="dfmp-uc-close" title="稍后再说">✕</button>
        </div>
        <div class="dfmp-uc-changelog" id="dfmp-uc-changelog"></div>
        <div class="dfmp-uc-actions">
          <button class="dfmp-uc-link-btn" id="dfmp-uc-ignore" title="此版本不再主动弹窗提醒">忽略此版本</button>
          <button class="dfmp-btn" id="dfmp-uc-later" style="height:28px;font-size:12px;">稍后再说</button>
          <button class="dfmp-btn primary" id="dfmp-uc-apply" style="height:28px;font-size:12px;">立即更新</button>
        </div>
      `;
      root.appendChild(updateCard);
      this.updateCardEl = updateCard;

      updateCard.querySelector("#dfmp-uc-close").addEventListener("click", () => {
        updateCard.classList.remove("open");
      });
      updateCard.querySelector("#dfmp-uc-later").addEventListener("click", () => {
        updateCard.classList.remove("open");
        this.toast("可随时点击工具条「插件」按钮进行更新");
      });
      updateCard.querySelector("#dfmp-uc-ignore").addEventListener("click", () => {
        if (this.pendingUpdate && this.pendingUpdate.remoteVersion) {
          storageSet("ignored_update_version", this.pendingUpdate.remoteVersion);
        }
        updateCard.classList.remove("open");
        this.toast("已忽略此版本提醒（新版本发布后将重新提醒）");
      });
      updateCard.querySelector("#dfmp-uc-apply").addEventListener("click", async () => {
        await this.applyPendingUpdate();
      });

      // Plugin Manager Modal
      const backdrop = document.createElement("div");
      backdrop.className = "dfmp-modal-backdrop";
      backdrop.innerHTML = `
        <div class="dfmp-modal" role="dialog" aria-label="DFM 插件平台">
          <div class="dfmp-modal-head">
            <div class="dfmp-modal-title">
              <span>SMT DFM 增强插件平台</span>
              <span class="dfmp-tag" id="dfmp-mgr-mode">v${CORE_VERSION}</span>
            </div>
            <button class="dfmp-close-btn" id="dfmp-mgr-close" title="关闭">✕</button>
          </div>
          <div class="dfmp-modal-body">
            <div class="dfmp-mgr-update-banner" id="dfmp-mgr-update-banner">
              <span id="dfmp-mgr-update-text">发现新版本</span>
              <button class="dfmp-btn primary" id="dfmp-mgr-apply-now" style="height:26px;font-size:11.5px;">立即更新</button>
            </div>
            <div>
              <div class="dfmp-section-title">
                <span>已安装功能模块</span>
                <span style="font-weight:400;color:#64748b;" id="dfmp-mgr-engine-state">等待 3D 引擎...</span>
              </div>
              <div class="dfmp-module-list" id="dfmp-mgr-mod-list"></div>
            </div>
            <div>
              <div class="dfmp-section-title">
                <span>GitHub / 模块化热更新源</span>
                <span style="font-weight:400;color:#64748b;">自动检测新版本并提示更新</span>
              </div>
              <div class="dfmp-update-box">
                <div class="dfmp-input-row">
                  <input type="text" class="dfmp-input" id="dfmp-inp-update-url" placeholder="${DEFAULT_GITHUB_UPDATE_BASE}" />
                  <button class="dfmp-btn primary" id="dfmp-btn-check-update">检测更新</button>
                </div>
                <div style="display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
                  <div class="dfmp-update-msg" id="dfmp-update-msg">默认源：GitHub (qpyfy/DFM)，支持自动降级 jsDelivr 加速镜像</div>
                  <div style="display:flex;gap:6px;">
                    <button class="dfmp-btn" id="dfmp-btn-save-url" style="height:26px;font-size:11.5px;">保存地址</button>
                    <button class="dfmp-btn" id="dfmp-btn-restore-gh" style="height:26px;font-size:11.5px;">恢复GitHub源</button>
                    <button class="dfmp-btn" id="dfmp-btn-clear-cache" style="height:26px;font-size:11.5px;">清除缓存</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="dfmp-modal-foot">
            <span id="dfmp-mgr-foot-info">Core v${CORE_VERSION}</span>
            <button class="dfmp-btn" id="dfmp-btn-reset-pos" style="height:26px;font-size:11.5px;">重置工具条位置</button>
          </div>
        </div>
      `;
      root.appendChild(backdrop);
      this.modalEl = backdrop;

      dock.querySelector("#dfmp-btn-manager").addEventListener("click", () => this.openManager());
      backdrop.querySelector("#dfmp-mgr-close").addEventListener("click", () => this.closeManager());
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) this.closeManager();
      });

      const inpUrl = backdrop.querySelector("#dfmp-inp-update-url");
      const msgEl = backdrop.querySelector("#dfmp-update-msg");
      const setMsg = (text, kind = "") => {
        msgEl.textContent = text;
        msgEl.className = "dfmp-update-msg" + (kind ? " " + kind : "");
      };

      backdrop.querySelector("#dfmp-mgr-apply-now").addEventListener("click", async () => {
        await this.applyPendingUpdate();
      });

      backdrop.querySelector("#dfmp-btn-save-url").addEventListener("click", () => {
        const clean = normalizeUpdateBaseUrl(inpUrl.value);
        inpUrl.value = clean;
        storageSet("update_base_url", clean);
        const host = getHost();
        if (typeof host.setUpdateBaseUrl === "function") host.setUpdateBaseUrl(clean);
        setMsg(clean ? `已保存更新源：${clean}` : "已清空更新源（仅使用内置模块）", "ok");
      });

      backdrop.querySelector("#dfmp-btn-restore-gh").addEventListener("click", () => {
        inpUrl.value = DEFAULT_GITHUB_UPDATE_BASE;
        storageSet("update_base_url", DEFAULT_GITHUB_UPDATE_BASE);
        const host = getHost();
        if (typeof host.setUpdateBaseUrl === "function") host.setUpdateBaseUrl(DEFAULT_GITHUB_UPDATE_BASE);
        setMsg(`已恢复默认 GitHub 更新源：${DEFAULT_GITHUB_UPDATE_BASE}`, "ok");
      });

      backdrop.querySelector("#dfmp-btn-check-update").addEventListener("click", async () => {
        const clean = normalizeUpdateBaseUrl(inpUrl.value) || this.getConfiguredUpdateBaseUrl();
        inpUrl.value = clean;
        storageSet("update_base_url", clean);
        const host = getHost();
        if (typeof host.setUpdateBaseUrl === "function") host.setUpdateBaseUrl(clean);
        if (!clean) {
          setMsg("请先填写更新源地址", "err");
          return;
        }
        setMsg("正在连接更新源检测最新版本...");
        try {
          const diff = await this.probeForUpdates({ baseUrl: clean, silent: false, forceShowPrompt: true });
          if (!diff.ok) {
            setMsg(diff.message || "检测更新失败", "err");
          } else if (diff.hasUpdate) {
            setMsg(`发现新版本 v${diff.remoteVersion}（当前 v${diff.localVersion}），请确认是否立即更新`, "ok");
          } else {
            setMsg(`当前已是最新版本 v${diff.localVersion} ✓`, "ok");
          }
        } catch (err) {
          setMsg("检测更新失败：" + (err && err.message ? err.message : err), "err");
        }
      });

      backdrop.querySelector("#dfmp-btn-clear-cache").addEventListener("click", async () => {
        const host = getHost();
        if (typeof host.clearHotCache === "function") {
          await host.clearHotCache();
        }
        storageSet("ignored_update_version", "");
        this.pendingUpdate = null;
        this._syncUpdateIndicators();
        setMsg("已清除热更新缓存，刷新页面后将使用内置模块", "ok");
      });

      backdrop.querySelector("#dfmp-btn-reset-pos").addEventListener("click", () => {
        this.dockEl.style.left = "16px";
        this.dockEl.style.top = "56px";
        storageSet("dock_pos", { left: 16, top: 56 });
        this.toast("已重置悬浮工具条位置");
      });
    }

    _makeDraggable(box, handle) {
      let dragging = false;
      let startX = 0, startY = 0, origLeft = 0, origTop = 0;

      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        dragging = true;
        const r = box.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = r.left;
        origTop = r.top;
        handle.setPointerCapture?.(e.pointerId);
        e.preventDefault();
      });

      window.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const nx = Math.max(6, Math.min(window.innerWidth - box.offsetWidth - 6, origLeft + (e.clientX - startX)));
        const ny = Math.max(6, Math.min(window.innerHeight - box.offsetHeight - 6, origTop + (e.clientY - startY)));
        box.style.left = nx + "px";
        box.style.top = ny + "px";
      });

      window.addEventListener("pointerup", () => {
        if (!dragging) return;
        dragging = false;
        const r = box.getBoundingClientRect();
        storageSet("dock_pos", { left: Math.round(r.left), top: Math.round(r.top) });
      });
    }

    _updateEngineDot() {
      if (!this.statusDotEl) return;
      const ready = this.bridge.engineReady;
      this.statusDotEl.classList.toggle("ready", ready);
      this.statusDotEl.title = ready
        ? `3D 引擎已连接 (camera=${this.bridge.cameraId || "auto"})`
        : "等待 ERP 3D 引擎加载...";
    }

    toast(msg, durationMs = 2600) {
      if (!this.toastEl) return;
      this.toastEl.textContent = msg;
      this.toastEl.classList.add("show");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastEl.classList.remove("show");
      }, durationMs);
    }

    openManager() {
      if (!this.modalEl) return;
      const host = getHost();
      const modeBadge = this.modalEl.querySelector("#dfmp-mgr-mode");
      modeBadge.textContent = `${host.modeLabel || host.mode || "Platform"} · v${CORE_VERSION}`;
      const engState = this.modalEl.querySelector("#dfmp-mgr-engine-state");
      engState.textContent = this.bridge.engineReady
        ? `● 引擎已连接 (${this.bridge.cameraId || "default"})`
        : "○ 等待 3D 画布初始化";
      engState.style.color = this.bridge.engineReady ? "#059669" : "#d97706";

      const inpUrl = this.modalEl.querySelector("#dfmp-inp-update-url");
      const savedUrl = this.getConfiguredUpdateBaseUrl();
      inpUrl.value = savedUrl || "";

      this.modalEl.querySelector("#dfmp-mgr-foot-info").textContent =
        `Core v${CORE_VERSION} · 已加载 ${this.modules.size} 个模块`;

      this._syncUpdateIndicators();
      this._renderManagerModules();
      this.modalEl.classList.add("open");
    }

    getConfiguredUpdateBaseUrl() {
      const host = getHost();
      const saved = storageGet("update_base_url", null);
      if (saved !== null && saved !== undefined && String(saved).trim() !== "") {
        return normalizeUpdateBaseUrl(saved);
      }
      return normalizeUpdateBaseUrl(host.defaultUpdateBaseUrl || DEFAULT_GITHUB_UPDATE_BASE);
    }

    _getInstalledPlatformVersion() {
      const host = getHost();
      if (typeof host.getInstalledVersion === "function") {
        const v = host.getInstalledVersion();
        if (v) return String(v);
      }
      return storageGet("installed_platform_version", CORE_VERSION) || CORE_VERSION;
    }

    _buildUpdateDiff(manifest, resolvedBaseUrl) {
      const localVersion = this._getInstalledPlatformVersion();
      const remoteVersion = String((manifest && manifest.platformVersion) || localVersion);
      const remoteMods = Array.isArray(manifest && manifest.modules) ? manifest.modules : [];
      const changes = [];

      for (const rm of remoteMods) {
        if (!rm || !rm.id) continue;
        const localRec = this.modules.get(rm.id);
        if (!localRec) {
          changes.push({
            type: "added",
            id: rm.id,
            name: rm.name || rm.id,
            to: rm.version || "1.0.0",
            changelog: rm.changelog || rm.description || ""
          });
        } else {
          const lv = (localRec.def && localRec.def.version) || "1.0.0";
          const rv = rm.version || "1.0.0";
          if (compareSemver(rv, lv) > 0) {
            changes.push({
              type: "updated",
              id: rm.id,
              name: rm.name || localRec.def.name || rm.id,
              from: lv,
              to: rv,
              changelog: rm.changelog || ""
            });
          }
        }
      }

      const platformNewer = compareSemver(remoteVersion, localVersion) > 0;
      const coreNewer = Boolean(
        manifest && manifest.core && manifest.core.version && compareSemver(manifest.core.version, CORE_VERSION) > 0
      );
      const hasUpdate = platformNewer || coreNewer || changes.length > 0;

      return {
        ok: true,
        hasUpdate,
        localVersion,
        remoteVersion,
        coreNewer,
        updatedAt: (manifest && manifest.updatedAt) || "",
        changelog: (manifest && manifest.changelog) || "",
        changes,
        resolvedBaseUrl: resolvedBaseUrl || this.getConfiguredUpdateBaseUrl(),
        manifest
      };
    }

    _syncUpdateIndicators() {
      const has = Boolean(this.pendingUpdate && this.pendingUpdate.hasUpdate);
      if (this.updateDotEl) {
        this.updateDotEl.classList.toggle("show", has);
      }
      if (this.modalEl) {
        const banner = this.modalEl.querySelector("#dfmp-mgr-update-banner");
        const txt = this.modalEl.querySelector("#dfmp-mgr-update-text");
        if (banner && txt) {
          banner.classList.toggle("show", has);
          if (has) {
            txt.textContent = `发现新版本 v${this.pendingUpdate.remoteVersion}（当前 v${this.pendingUpdate.localVersion}）`;
          }
        }
      }
    }

    showUpdatePrompt(diff) {
      if (!this.updateCardEl || !diff || !diff.hasUpdate) return;
      this.updateCardEl.querySelector("#dfmp-uc-ver").textContent =
        `v${diff.localVersion} → v${diff.remoteVersion}`;
      const logEl = this.updateCardEl.querySelector("#dfmp-uc-changelog");
      const lines = [];
      if (diff.changelog) {
        lines.push(`<div>${this._esc(diff.changelog)}</div>`);
      }
      if (diff.updatedAt) {
        lines.push(`<div style="font-size:11px;color:#64748b;margin-top:2px;">发布日期：${this._esc(diff.updatedAt)}</div>`);
      }
      for (const ch of (diff.changes || [])) {
        if (ch.type === "added") {
          lines.push(
            `<div class="dfmp-uc-change-item"><span class="dfmp-uc-badge-add">新增</span><span><b>${this._esc(ch.name)}</b> v${this._esc(ch.to)}${ch.changelog ? " · " + this._esc(ch.changelog) : ""}</span></div>`
          );
        } else {
          lines.push(
            `<div class="dfmp-uc-change-item"><span class="dfmp-uc-badge-upd">升级</span><span><b>${this._esc(ch.name)}</b> v${this._esc(ch.from)} → v${this._esc(ch.to)}${ch.changelog ? " · " + this._esc(ch.changelog) : ""}</span></div>`
          );
        }
      }
      if (lines.length === 0) {
        lines.push(`<div>检测到远端平台新版本，是否立即热更新？</div>`);
      }
      logEl.innerHTML = lines.join("");
      const btnApply = this.updateCardEl.querySelector("#dfmp-uc-apply");
      btnApply.disabled = false;
      btnApply.textContent = "立即更新";
      this.updateCardEl.classList.add("open");
    }

    async probeForUpdates(opts) {
      const { baseUrl, silent = true, forceShowPrompt = false } = opts || {};
      const targetUrl = normalizeUpdateBaseUrl(baseUrl || this.getConfiguredUpdateBaseUrl());
      if (!targetUrl) {
        return { ok: false, hasUpdate: false, message: "未配置更新源地址" };
      }
      const host = getHost();
      let res;
      if (typeof host.probeUpdates === "function") {
        res = await host.probeUpdates(targetUrl);
      } else {
        // Fallback direct fetch
        const sep = targetUrl.includes("?") ? "&" : "?";
        const text = await host.fetchText(`${targetUrl}/manifest.json${sep}_ts=${Date.now()}`);
        res = { ok: true, manifest: JSON.parse(text), resolvedBaseUrl: targetUrl };
      }
      if (!res || !res.ok || !res.manifest) {
        return { ok: false, hasUpdate: false, message: (res && res.message) || "无法读取远端 manifest.json" };
      }

      const diff = this._buildUpdateDiff(res.manifest, res.resolvedBaseUrl || targetUrl);
      this.pendingUpdate = diff.hasUpdate ? diff : null;
      this._syncUpdateIndicators();

      if (diff.hasUpdate) {
        const ignored = storageGet("ignored_update_version", "");
        if (forceShowPrompt || ignored !== diff.remoteVersion) {
          this.showUpdatePrompt(diff);
        }
      } else if (!silent) {
        this.toast(`当前已是最新版本 v${diff.localVersion}`);
      }
      return diff;
    }

    async applyPendingUpdate() {
      const diff = this.pendingUpdate;
      if (!diff || !diff.hasUpdate) {
        this.toast("当前没有待安装的更新");
        return { ok: false, message: "无可用更新" };
      }
      const btnCard = this.updateCardEl ? this.updateCardEl.querySelector("#dfmp-uc-apply") : null;
      const btnMgr = this.modalEl ? this.modalEl.querySelector("#dfmp-mgr-apply-now") : null;
      if (btnCard) { btnCard.disabled = true; btnCard.textContent = "正在更新..."; }
      if (btnMgr) { btnMgr.disabled = true; btnMgr.textContent = "更新中..."; }

      const host = getHost();
      try {
        const base = diff.resolvedBaseUrl || this.getConfiguredUpdateBaseUrl();
        const res = typeof host.applyUpdates === "function"
          ? await host.applyUpdates(base, diff.manifest)
          : await host.checkUpdates(base);

        if (res && res.ok) {
          storageSet("installed_platform_version", diff.remoteVersion);
          storageSet("ignored_update_version", "");
          this.pendingUpdate = null;
          this._syncUpdateIndicators();
          if (this.updateCardEl) this.updateCardEl.classList.remove("open");
          this._renderManagerModules();
          const needRefreshHint = diff.coreNewer ? "（核心已升级，刷新页面后生效）" : "（模块已实时热更新生效）";
          this.toast(`已更新至 v${diff.remoteVersion} ${needRefreshHint}`, 4200);
          return res;
        }
        const errMsg = (res && res.message) || "更新失败";
        this.toast("更新失败：" + errMsg, 3600);
        return { ok: false, message: errMsg };
      } catch (err) {
        const errMsg = err && err.message ? err.message : String(err);
        this.toast("更新失败：" + errMsg, 3600);
        return { ok: false, message: errMsg };
      } finally {
        if (btnCard) { btnCard.disabled = false; btnCard.textContent = "立即更新"; }
        if (btnMgr) { btnMgr.disabled = false; btnMgr.textContent = "立即更新"; }
      }
    }

    _scheduleAutoUpdateCheck() {
      if (this._autoCheckScheduled) return;
      this._autoCheckScheduled = true;
      setTimeout(() => {
        const url = this.getConfiguredUpdateBaseUrl();
        if (!url) return;
        this.probeForUpdates({ baseUrl: url, silent: true, forceShowPrompt: false }).catch(() => {});
      }, 1500);
    }

    closeManager() {
      if (this.modalEl) this.modalEl.classList.remove("open");
    }

    _renderManagerModules() {
      if (!this.modalEl) return;
      const list = this.modalEl.querySelector("#dfmp-mgr-mod-list");
      list.innerHTML = "";
      if (this.modules.size === 0) {
        list.innerHTML = `<div style="padding:14px;text-align:center;color:#94a3b8;font-size:12px;">暂无已注册模块</div>`;
        return;
      }
      for (const [id, rec] of this.modules.entries()) {
        const row = document.createElement("div");
        row.className = "dfmp-module-item";
        const sc = rec.def.shortcut ? `<span class="dfmp-tag" style="font-family:var(--dfmp-mono);">${rec.def.shortcut}</span>` : "";
        row.innerHTML = `
          <div style="min-width:0;">
            <div class="dfmp-module-name">
              <span>${this._esc(rec.def.name || id)}</span>
              <span class="dfmp-module-ver">v${this._esc(rec.def.version || "1.0.0")}</span>
              ${sc}
            </div>
            <div class="dfmp-module-desc">${this._esc(rec.def.description || "")}</div>
          </div>
          <label class="dfmp-switch" title="启用或禁用此模块">
            <input type="checkbox" ${rec.enabled ? "checked" : ""} />
            <span class="dfmp-switch-slider"></span>
          </label>
        `;
        const chk = row.querySelector("input");
        chk.addEventListener("change", () => {
          this.setModuleEnabled(id, chk.checked);
        });
        list.appendChild(row);
      }
    }

    _esc(str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    registerModule(def) {
      if (!def || !def.id || typeof def.mount !== "function") {
        console.warn("[DFMP] Invalid module definition:", def);
        return;
      }
      const id = String(def.id);
      // If hot-reloading an existing module, cleanly destroy old instance first
      if (this.modules.has(id)) {
        this._unmountModule(id);
      }

      const enabled = this._disabledMap[id] === true ? false : (def.defaultEnabled !== false);
      const rec = {
        def,
        enabled,
        instance: null,
        btnEl: null,
        badgeEl: null
      };
      this.modules.set(id, rec);

      if (this._uiReady) {
        this._mountModuleIfEnabled(id);
      }
    }

    _mountAllRegisteredModules() {
      for (const id of this.modules.keys()) {
        this._mountModuleIfEnabled(id);
      }
    }

    _mountModuleIfEnabled(id) {
      const rec = this.modules.get(id);
      if (!rec || !rec.enabled || rec.instance) return;

      const btn = document.createElement("button");
      btn.className = "dfmp-dock-btn";
      btn.dataset.moduleId = id;
      btn.title = `${rec.def.name || id}${rec.def.shortcut ? ` (快捷键 ${rec.def.shortcut})` : ""}`;
      btn.innerHTML =
        `${rec.def.icon || ""}` +
        `<span>${this._esc(rec.def.shortName || rec.def.name || id)}</span>` +
        `<span class="dfmp-btn-badge"></span>` +
        (rec.def.shortcut ? `<span class="dfmp-kbd">${this._esc(rec.def.shortcut)}</span>` : "");

      const badge = btn.querySelector(".dfmp-btn-badge");
      this.dockModulesEl.appendChild(btn);
      rec.btnEl = btn;
      rec.badgeEl = badge;

      const ctx = {
        bridge: this.bridge,
        bus: this.bus,
        platform: this,
        storage: {
          get: (k, fb) => storageGet(`mod_${id}_${k}`, fb),
          set: (k, v) => storageSet(`mod_${id}_${k}`, v)
        },
        ui: {
          root: this.rootEl,
          toast: (m, d) => this.toast(m, d),
          setButtonActive: (active) => btn.classList.toggle("active", Boolean(active)),
          setButtonBadge: (val) => {
            const has = val !== null && val !== undefined && val !== "" && val !== 0;
            badge.textContent = has ? String(val) : "";
            badge.classList.toggle("show", has);
          }
        }
      };

      try {
        rec.instance = rec.def.mount(ctx) || {};
      } catch (err) {
        console.error(`[DFMP] Failed to mount module "${id}":`, err);
        this.toast(`模块 ${rec.def.name || id} 加载失败`);
      }

      btn.addEventListener("click", () => {
        if (rec.instance && typeof rec.instance.toggle === "function") {
          rec.instance.toggle();
        }
      });
    }

    _unmountModule(id) {
      const rec = this.modules.get(id);
      if (!rec) return;
      try {
        if (rec.instance && typeof rec.instance.destroy === "function") {
          rec.instance.destroy();
        }
      } catch (err) {
        console.error(`[DFMP] Error destroying module "${id}":`, err);
      }
      rec.instance = null;
      if (rec.btnEl && rec.btnEl.parentNode) {
        rec.btnEl.parentNode.removeChild(rec.btnEl);
      }
      rec.btnEl = null;
      rec.badgeEl = null;
    }

    setModuleEnabled(id, enabled) {
      const rec = this.modules.get(id);
      if (!rec) return;
      rec.enabled = Boolean(enabled);
      if (rec.enabled) {
        delete this._disabledMap[id];
        this._mountModuleIfEnabled(id);
        this.toast(`已启用模块：${rec.def.name || id}`);
      } else {
        this._disabledMap[id] = true;
        this._unmountModule(id);
        this.toast(`已停用模块：${rec.def.name || id}`);
      }
      storageSet("disabled_modules", this._disabledMap);
    }

    _bindGlobalShortcuts() {
      window.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) {
          return;
        }
        const key = String(e.key || "").toUpperCase();
        for (const rec of this.modules.values()) {
          if (!rec.enabled || !rec.def.shortcut) continue;
          if (String(rec.def.shortcut).toUpperCase() === key) {
            e.preventDefault();
            if (rec.instance && typeof rec.instance.toggle === "function") {
              rec.instance.toggle();
            }
            return;
          }
        }
      });
    }
  }

  global.DFMPlatform = new DFMPlatformRuntime();

  // Flush any modules that registered before core loaded
  if (Array.isArray(global.__DFM_PENDING_MODULES__)) {
    for (const def of global.__DFM_PENDING_MODULES__) {
      global.DFMPlatform.registerModule(def);
    }
    global.__DFM_PENDING_MODULES__ = [];
  }
})(window);


// ===== Built-in Module: measure (v1.0.1) =====
/**
 * SMT DFM Platform Module: 2D Multi-Measurement Ruler (v1.0.0)
 * - Supports unlimited simultaneous measurements on 2D / Gerber PCB view
 * - Assigns a distinct high-contrast color to each measurement automatically
 * - Smart horizontal / vertical auto-snap, Shift 0°/45°/90° lock, Alt free angle
 * - Live camera pan/zoom tracking, Top/Bottom auto X-mirror calibration, mm/mil toggle
 * - Individual hover highlight, single copy/delete, undo (Ctrl+Z), batch copy, keep-annotations mode
 */
(function (global) {
  "use strict";

  const MM_TO_MIL = 1 / 0.0254;

  // 10 distinct high-contrast CAD colors for consecutive measurements
  const MEASURE_PALETTE = [
    { name: "橙", stroke: "#f97316", soft: "rgba(249,115,22,0.22)", guide: "rgba(249,115,22,0.50)", badgeBg: "#ea580c" },
    { name: "青", stroke: "#06b6d4", soft: "rgba(6,182,212,0.22)",  guide: "rgba(6,182,212,0.50)",  badgeBg: "#0891b2" },
    { name: "紫", stroke: "#a855f7", soft: "rgba(168,85,247,0.22)", guide: "rgba(168,85,247,0.50)", badgeBg: "#9333ea" },
    { name: "绿", stroke: "#10b981", soft: "rgba(16,185,129,0.22)", guide: "rgba(16,185,129,0.50)", badgeBg: "#059669" },
    { name: "粉", stroke: "#ec4899", soft: "rgba(236,72,153,0.22)", guide: "rgba(236,72,153,0.50)", badgeBg: "#db2777" },
    { name: "金", stroke: "#eab308", soft: "rgba(234,179,8,0.22)",  guide: "rgba(234,179,8,0.50)",  badgeBg: "#ca8a04" },
    { name: "蓝", stroke: "#3b82f6", soft: "rgba(59,130,246,0.22)", guide: "rgba(59,130,246,0.50)", badgeBg: "#2563eb" },
    { name: "红", stroke: "#ef4444", soft: "rgba(239,68,68,0.22)",  guide: "rgba(239,68,68,0.50)",  badgeBg: "#dc2626" },
    { name: "柠", stroke: "#84cc16", soft: "rgba(132,204,22,0.22)", guide: "rgba(132,204,22,0.50)", badgeBg: "#65a30d" },
    { name: "靛", stroke: "#6366f1", soft: "rgba(99,102,241,0.22)", guide: "rgba(99,102,241,0.50)", badgeBg: "#4f46e5" }
  ];

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatCoordData(ptMm, originMm, unit) {
    const mul = unit === "mil" ? MM_TO_MIL : 1;
    const dec = unit === "mil" ? 1 : 2;
    const fmt = (v) => (v * mul).toFixed(dec);
    const fmtSigned = (v) => (v >= 0 ? "+" : "") + (v * mul).toFixed(dec);
    const res = {
      unit,
      xStr: ptMm ? fmt(ptMm.x) : "--",
      yStr: ptMm ? fmt(ptMm.y) : "--",
      hasDelta: false,
      dxStr: "",
      dyStr: "",
      distStr: "",
      angStr: ""
    };
    if (ptMm && originMm) {
      const dx = ptMm.x - originMm.x;
      const dy = ptMm.y - originMm.y;
      const dist = Math.hypot(dx, dy);
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      res.hasDelta = true;
      res.dxStr = fmtSigned(dx);
      res.dyStr = fmtSigned(dy);
      res.distStr = fmt(dist);
      res.angStr = ang.toFixed(1) + "°";
    }
    return res;
  }

  function snapMeasurePointMm(originMm, rawMm, pxPerMm, opts) {
    if (!originMm || !rawMm) return { x: rawMm ? rawMm.x : 0, y: rawMm ? rawMm.y : 0, snap: "none" };
    const { autoSnap = true, shiftKey = false, altKey = false } = opts || {};
    if (altKey || (!autoSnap && !shiftKey)) {
      return { x: rawMm.x, y: rawMm.y, snap: "none" };
    }
    const dx = rawMm.x - originMm.x;
    const dy = rawMm.y - originMm.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1e-4) return { x: rawMm.x, y: rawMm.y, snap: "none" };

    // Shift held: strict 0° / 45° / 90° lock
    if (shiftKey) {
      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const lockedDeg = Math.round(rawDeg / 45) * 45;
      const mod = ((lockedDeg % 180) + 180) % 180;
      if (mod === 0) return { x: rawMm.x, y: originMm.y, snap: "H" };
      if (mod === 90) return { x: originMm.x, y: rawMm.y, snap: "V" };
      const rad = (lockedDeg * Math.PI) / 180;
      const proj = dx * Math.cos(rad) + dy * Math.sin(rad);
      return {
        x: originMm.x + proj * Math.cos(rad),
        y: originMm.y + proj * Math.sin(rad),
        snap: "D45"
      };
    }

    // Smart Horizontal / Vertical Auto-Snap: <= 5.5° or <= 9px perpendicular screen tolerance
    const scale = Math.max(0.1, Number(pxPerMm) || 10);
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const degH = (Math.atan2(absDy, absDx) * 180) / Math.PI;
    const degV = (Math.atan2(absDx, absDy) * 180) / Math.PI;
    const perpHPx = absDy * scale;
    const perpVPx = absDx * scale;

    if (absDx >= absDy && (degH <= 5.5 || perpHPx <= 9)) {
      return { x: rawMm.x, y: originMm.y, snap: "H" };
    }
    if (absDy > absDx && (degV <= 5.5 || perpVPx <= 9)) {
      return { x: originMm.x, y: rawMm.y, snap: "V" };
    }
    return { x: rawMm.x, y: rawMm.y, snap: "none" };
  }

  function pcbMmToScreenPx(xMm, yMm, bbox, rect, xInv) {
    const spanX = bbox.maxX - bbox.minX;
    const spanY = bbox.maxY - bbox.minY;
    const xMil = xMm * MM_TO_MIL;
    const yMil = yMm * MM_TO_MIL;
    const nx = xInv ? (bbox.maxX - xMil) / spanX : (xMil - bbox.minX) / spanX;
    const ny = (bbox.maxY - yMil) / spanY;
    return { x: nx * rect.width, y: ny * rect.height };
  }

  const measureModuleDef = {
    id: "measure",
    name: "2D 多次测量标尺",
    shortName: "测距",
    version: "1.0.1",
    shortcut: "R",
    defaultEnabled: true,
    description: "支持连续多次 2D 测量并同时保留不同颜色标注、正交自动吸附、mm/mil 切换、画布标尺与一键复制。",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"></path><path d="m14.5 12.5 2-2"></path><path d="m11.5 9.5 2-2"></path><path d="m8.5 6.5 2-2"></path><path d="m17.5 15.5 2-2"></path></svg>`,

    mount(ctx) {
      const { bridge, bus, ui, storage } = ctx;

      // Persistent preferences
      let coordUnit = storage.get("unit", "mm") === "mil" ? "mil" : "mm";
      let autoSnap = storage.get("autoSnap", true) !== false;
      let engineRulerOn = false;

      // Multi-measurement state
      let pickingActive = false;       // True when click-to-measure crosshair mode is ON
      let annotationsVisible = true;   // Saved measurements remain visible even after exiting picking mode
      let measurements = [];           // [{ id, seq, colorIdx, start: {x,y}, end: {x,y,snap} }]
      let nextSeq = 1;                 // Monotonically increasing measurement number (#1, #2, ...)
      let draftStartMm = null;         // { x, y } while waiting for 2nd click
      let hoverHighlightId = null;     // ID of saved measurement hovered in list
      let listCollapsed = false;

      let shiftDown = false;
      let altDown = false;
      let cachedCamBBox = null;
      let lastXInverted = false;
      let isIn3DView = false;
      let renderRaf = 0;
      let bboxRaf = 0;
      let pointerDownPos = null;
      let rightDownPos = null;
      let boundCanvas = null;
      let resizeObserver = null;

      function getNextPalette() {
        return MEASURE_PALETTE[(nextSeq - 1) % MEASURE_PALETTE.length];
      }

      function getPaletteByIdx(idx) {
        return MEASURE_PALETTE[((idx % MEASURE_PALETTE.length) + MEASURE_PALETTE.length) % MEASURE_PALETTE.length];
      }

      /* ===== DOM Creation ===== */
      const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svgEl.setAttribute("class", "dfmp-measure-svg");
      ui.root.appendChild(svgEl);

      const hudEl = document.createElement("div");
      hudEl.className = "dfmp-measure-hud";
      hudEl.innerHTML = `
        <span class="dfmp-m-title">
          <span class="dfmp-m-swatch" id="dfmp-m-next-swatch"></span>
          <span>多次测距</span>
        </span>
        <span class="dfmp-m-readout" id="dfmp-m-readout">点击板面定起点</span>
        <span class="dfmp-m-snap" id="dfmp-m-snap"></span>
        <button class="dfmp-m-btn" id="dfmp-m-unit" title="切换单位 (mm / mil)">mm</button>
        <button class="dfmp-m-btn" id="dfmp-m-snap-btn" title="水平/垂直自动吸附（按住 Shift 锁 0°/45°/90°，按住 Alt 自由角度）">正交吸附</button>
        <button class="dfmp-m-btn" id="dfmp-m-ruler" title="开启/关闭 2D 画布四周原生刻度标尺">画布标尺</button>
        <button class="dfmp-m-btn" id="dfmp-m-undo" title="撤销当前起点或删除上一条测量 (Ctrl+Z)">撤销</button>
        <button class="dfmp-m-btn" id="dfmp-m-copy" title="复制全部测量结果到剪贴板">复制全部</button>
        <button class="dfmp-m-btn danger" id="dfmp-m-clear" title="清空全部测量标注">清空</button>
        <button class="dfmp-m-btn" id="dfmp-m-exit" title="停止取点但保留画布标注 (Esc)">结束取点</button>
      `;
      ui.root.appendChild(hudEl);

      const listCardEl = document.createElement("div");
      listCardEl.className = "dfmp-measure-list-card";
      listCardEl.innerHTML = `
        <div class="dfmp-ml-head">
          <span id="dfmp-ml-title">已保留测量 (0)</span>
          <div class="dfmp-ml-head-actions">
            <button class="dfmp-m-btn" id="dfmp-ml-toggle-vis" style="height:21px;padding:0 6px;font-size:11px;" title="显示或隐藏画布上的测量线">隐藏</button>
            <button class="dfmp-m-btn" id="dfmp-ml-collapse" style="height:21px;padding:0 6px;font-size:11px;" title="折叠/展开记录列表">收起</button>
            <button class="dfmp-m-btn danger" id="dfmp-ml-clear-all" style="height:21px;padding:0 6px;font-size:11px;" title="清空全部测量记录">清空</button>
          </div>
        </div>
        <div class="dfmp-ml-body" id="dfmp-ml-body"></div>
      `;
      ui.root.appendChild(listCardEl);

      const swatchEl = hudEl.querySelector("#dfmp-m-next-swatch");
      const readoutEl = hudEl.querySelector("#dfmp-m-readout");
      const snapBadgeEl = hudEl.querySelector("#dfmp-m-snap");
      const btnUnit = hudEl.querySelector("#dfmp-m-unit");
      const btnSnap = hudEl.querySelector("#dfmp-m-snap-btn");
      const btnRuler = hudEl.querySelector("#dfmp-m-ruler");
      const btnUndo = hudEl.querySelector("#dfmp-m-undo");
      const btnCopy = hudEl.querySelector("#dfmp-m-copy");
      const btnClear = hudEl.querySelector("#dfmp-m-clear");
      const btnExit = hudEl.querySelector("#dfmp-m-exit");

      const mlTitleEl = listCardEl.querySelector("#dfmp-ml-title");
      const mlBodyEl = listCardEl.querySelector("#dfmp-ml-body");
      const btnMlVis = listCardEl.querySelector("#dfmp-ml-toggle-vis");
      const btnMlCollapse = listCardEl.querySelector("#dfmp-ml-collapse");
      const btnMlClearAll = listCardEl.querySelector("#dfmp-ml-clear-all");

      /* ===== Canvas Alignment & Coordinate Helpers ===== */
      function syncSvgRect() {
        const canvas = bridge.getCanvas();
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        svgEl.style.left = rect.left + "px";
        svgEl.style.top = rect.top + "px";
        svgEl.style.width = rect.width + "px";
        svgEl.style.height = rect.height + "px";
        svgEl.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
        return rect;
      }

      function getPxPerMm(rect) {
        if (!cachedCamBBox || !rect || rect.width <= 0) return 10;
        const spanMm = Math.abs(cachedCamBBox.maxX - cachedCamBBox.minX) * 0.0254;
        return spanMm > 0.01 ? rect.width / spanMm : 10;
      }

      function shouldRenderOverlay() {
        if (pickingActive) return true;
        return annotationsVisible && measurements.length > 0;
      }

      function updateDockBadge() {
        ui.setButtonActive(pickingActive);
        ui.setButtonBadge(measurements.length > 0 ? measurements.length : 0);
      }

      function syncListCard() {
        const count = measurements.length;
        listCardEl.classList.toggle("open", count > 0);
        mlTitleEl.textContent = `已保留测量 (${count})`;
        btnMlVis.textContent = annotationsVisible ? "隐藏" : "显示";
        btnMlVis.classList.toggle("active", !annotationsVisible);
        btnMlCollapse.textContent = listCollapsed ? "展开" : "收起";
        mlBodyEl.classList.toggle("collapsed", listCollapsed);

        if (count === 0) {
          mlBodyEl.innerHTML = "";
          return;
        }

        const frag = document.createDocumentFragment();
        for (const m of measurements) {
          const pal = getPaletteByIdx(m.colorIdx);
          const d = formatCoordData(m.end, m.start, coordUnit);
          const snapTxt = m.end.snap === "H" ? "水平" : (m.end.snap === "V" ? "垂直" : (m.end.snap === "D45" ? "45°" : d.angStr));
          const row = document.createElement("div");
          row.className = "dfmp-ml-row";
          row.dataset.mid = String(m.id);
          row.innerHTML = `
            <div class="dfmp-ml-left">
              <span class="dfmp-ml-idx" style="background:${pal.badgeBg};">#${m.seq}</span>
              <div class="dfmp-ml-info">
                <div class="dfmp-ml-dist">${esc(d.distStr)} ${esc(d.unit)} <span style="font-size:10.5px;color:#cbd5e1;font-weight:500;">${esc(snapTxt)}</span></div>
                <div class="dfmp-ml-sub">ΔX ${esc(d.dxStr)} · ΔY ${esc(d.dyStr)}</div>
              </div>
            </div>
            <div class="dfmp-ml-ops">
              <button class="dfmp-ml-icon-btn copy" title="复制此条测量">📋</button>
              <button class="dfmp-ml-icon-btn del" title="删除此条测量">✕</button>
            </div>
          `;
          row.addEventListener("mouseenter", () => {
            hoverHighlightId = m.id;
            scheduleDraw(false);
          });
          row.addEventListener("mouseleave", () => {
            if (hoverHighlightId === m.id) {
              hoverHighlightId = null;
              scheduleDraw(false);
            }
          });
          row.querySelector(".copy").addEventListener("click", (e) => {
            e.stopPropagation();
            copyMeasurements([m]);
          });
          row.querySelector(".del").addEventListener("click", (e) => {
            e.stopPropagation();
            removeMeasurement(m.id);
          });
          frag.appendChild(row);
        }
        mlBodyEl.innerHTML = "";
        mlBodyEl.appendChild(frag);
      }

      function renderHud(rect) {
        if (!pickingActive) {
          hudEl.classList.remove("open");
          return;
        }
        hudEl.classList.add("open");
        const nextPal = getNextPalette();
        swatchEl.style.background = nextPal.stroke;
        btnUnit.textContent = coordUnit;
        btnSnap.classList.toggle("active", autoSnap);
        btnSnap.textContent = autoSnap ? "正交吸附 ✓" : "正交吸附";
        btnRuler.classList.toggle("ruler-on", engineRulerOn);
        btnUndo.disabled = !draftStartMm && measurements.length === 0;
        btnClear.disabled = !draftStartMm && measurements.length === 0;

        if (isIn3DView) {
          snapBadgeEl.className = "dfmp-m-snap";
          snapBadgeEl.textContent = "";
          readoutEl.innerHTML = `<span style="color:#fbbf24;">当前为 3D 视图</span> · 请切回 2D / Gerber 视图测量`;
          return;
        }

        const cursor = bridge.lastCursorMm;
        const activeEnd = draftStartMm && cursor
          ? snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {
              autoSnap,
              shiftKey: shiftDown,
              altKey: altDown
            })
          : null;

        const snapKind = activeEnd ? (activeEnd.snap || "none") : "none";
        if (snapKind === "H") {
          snapBadgeEl.className = "dfmp-m-snap show snap-h";
          snapBadgeEl.textContent = "水平 0°";
        } else if (snapKind === "V") {
          snapBadgeEl.className = "dfmp-m-snap show snap-v";
          snapBadgeEl.textContent = "垂直 90°";
        } else if (snapKind === "D45") {
          snapBadgeEl.className = "dfmp-m-snap show snap-d";
          snapBadgeEl.textContent = "45° 锁角";
        } else {
          snapBadgeEl.className = "dfmp-m-snap";
          snapBadgeEl.textContent = "";
        }

        if (draftStartMm && activeEnd) {
          const d = formatCoordData(activeEnd, draftStartMm, coordUnit);
          readoutEl.innerHTML =
            `<span style="color:${nextPal.stroke};font-weight:700;">#${nextSeq} 测量中</span> ` +
            `直线 <span class="dfmp-m-val">${esc(d.distStr)} ${esc(d.unit)}</span> · ` +
            `ΔX <span class="dfmp-m-val">${esc(d.dxStr)}</span> / ΔY <span class="dfmp-m-val">${esc(d.dyStr)}</span> · ` +
            `${esc(d.angStr)}`;
        } else if (cursor) {
          const d = formatCoordData(cursor, null, coordUnit);
          const cntNote = measurements.length > 0 ? `已留 ${measurements.length} 条 · ` : "";
          readoutEl.innerHTML =
            `<span style="color:#93c5fd;">${cntNote}点击定 #${nextSeq} 起点</span> · ` +
            `X <span class="dfmp-m-val">${esc(d.xStr)}</span> Y <span class="dfmp-m-val">${esc(d.yStr)}</span> ${esc(d.unit)}`;
        } else {
          readoutEl.textContent = `移动鼠标到 2D 板面，点击定 #${nextSeq} 起点`;
        }
      }

      /* ===== SVG Drawing (Multi-Color Segments + Live Draft) ===== */
      function buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, opts) {
        const { isDraft = false, isHighlighted = false } = opts || {};
        const pal = getPaletteByIdx(seg.colorIdx);
        const p0 = pcbMmToScreenPx(seg.start.x, seg.start.y, bbox, rect, xInv);
        const p1 = pcbMmToScreenPx(seg.end.x, seg.end.y, bbox, rect, xInv);
        const snap = seg.end.snap || "none";
        const d = formatCoordData(seg.end, seg.start, coordUnit);
        const lineW = isHighlighted ? 3.4 : (isDraft ? 2.4 : 2.2);
        const haloW = isHighlighted ? 6.2 : 4.4;

        // Full-axis snap guide ONLY for active draft line (keeps saved canvas clean!)
        if (isDraft) {
          if (snap === "H") {
            parts.push(`<line x1="0" y1="${p0.y.toFixed(1)}" x2="${W}" y2="${p0.y.toFixed(1)}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="6 4"/>`);
          } else if (snap === "V") {
            parts.push(`<line x1="${p0.x.toFixed(1)}" y1="0" x2="${p0.x.toFixed(1)}" y2="${H}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="6 4"/>`);
          }
        }

        // Diagonal orthogonal ΔX / ΔY right-triangle projection guides
        const dxPx = Math.abs(p1.x - p0.x);
        const dyPx = Math.abs(p1.y - p0.y);
        if (snap === "none" || snap === "D45") {
          if (dxPx > 16 && dyPx > 16) {
            const cornerX = p1.x;
            const cornerY = p0.y;
            parts.push(
              `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${cornerX.toFixed(1)}" y2="${cornerY.toFixed(1)}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
              `<line x1="${cornerX.toFixed(1)}" y1="${cornerY.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="4 3"/>`
            );
            if (dxPx > 54 && (isDraft || isHighlighted)) {
              const mx = (p0.x + cornerX) / 2;
              const my = cornerY + (p1.y >= p0.y ? -6 : 14);
              parts.push(`<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="middle" fill="#fde68a" stroke="rgba(15,23,42,0.92)" stroke-width="3" paint-order="stroke" font-size="10.5" font-family="Consolas,Menlo,monospace" font-weight="700">ΔX ${esc(d.dxStr)}</text>`);
            }
            if (dyPx > 40 && (isDraft || isHighlighted)) {
              const mx = cornerX + (p1.x >= p0.x ? 8 : -8);
              const my = (cornerY + p1.y) / 2 + 4;
              const anchor = p1.x >= p0.x ? "start" : "end";
              parts.push(`<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="${anchor}" fill="#bae6fd" stroke="rgba(15,23,42,0.92)" stroke-width="3" paint-order="stroke" font-size="10.5" font-family="Consolas,Menlo,monospace" font-weight="700">ΔY ${esc(d.dyStr)}</text>`);
            }
          }
        }

        // Main line (dark contrast halo + distinct palette foreground stroke)
        const dashAttr = isDraft ? ` stroke-dasharray="7 4"` : "";
        parts.push(
          `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="rgba(15,23,42,0.78)" stroke-width="${haloW}" stroke-linecap="round"/>`,
          `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="${lineW}" stroke-linecap="round"${dashAttr}/>`
        );

        // Origin & Endpoint markers in this measurement's distinct color
        parts.push(
          `<circle cx="${p0.x.toFixed(1)}" cy="${p0.y.toFixed(1)}" r="${isHighlighted ? 6.5 : 5}" fill="${pal.soft}" stroke="${pal.stroke}" stroke-width="1.8"/>`,
          `<line x1="${(p0.x - 9).toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${(p0.x + 9).toFixed(1)}" y2="${p0.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.4"/>`,
          `<line x1="${p0.x.toFixed(1)}" y1="${(p0.y - 9).toFixed(1)}" x2="${p0.x.toFixed(1)}" y2="${(p0.y + 9).toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.4"/>`,
          `<circle cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="${isHighlighted ? 5.8 : 4.5}" fill="${pal.stroke}" stroke="#ffffff" stroke-width="1.5"/>`,
          `<line x1="${(p1.x - 9).toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${(p1.x + 9).toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.2"/>`,
          `<line x1="${p1.x.toFixed(1)}" y1="${(p1.y - 9).toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${(p1.y + 9).toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.2"/>`
        );

        // Floating midpoint dimension pill with #N colored index chip!
        const snapPrefix = snap === "H" ? "水平 " : (snap === "V" ? "垂直 " : (snap === "D45" ? "45° " : ""));
        const idxLbl = `#${seg.seq}`;
        const valLbl = `${snapPrefix}${d.distStr} ${d.unit}`;
        const idxW = idxLbl.length * 7.2 + 10;
        const valW = valLbl.length * 7.2 + 12;
        const totalW = idxW + valW + 4;
        const midX = Math.max(totalW / 2 + 8, Math.min(W - totalW / 2 - 8, (p0.x + p1.x) / 2));
        const midY = Math.max(26, Math.min(H - 16, (p0.y + p1.y) / 2 - 14));
        const bx = midX - totalW / 2;
        const by = midY - 13;

        parts.push(
          `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${totalW.toFixed(1)}" height="21" rx="5" fill="rgba(15,23,42,0.93)" stroke="${pal.stroke}" stroke-width="${isHighlighted ? 2.2 : 1.5}"/>`,
          `<rect x="${(bx + 2).toFixed(1)}" y="${(by + 2).toFixed(1)}" width="${idxW.toFixed(1)}" height="17" rx="3.5" fill="${pal.badgeBg}"/>`,
          `<text x="${(bx + 2 + idxW / 2).toFixed(1)}" y="${(by + 14).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="10.5" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(idxLbl)}</text>`,
          `<text x="${(bx + idxW + 4 + valW / 2).toFixed(1)}" y="${(by + 14.5).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(valLbl)}</text>`
        );
      }

      async function drawOverlay(forceRefreshBBox) {
        if (!shouldRenderOverlay()) {
          svgEl.classList.remove("open");
          svgEl.innerHTML = "";
          renderHud(null);
          return;
        }

        const rect = syncSvgRect();
        if (!rect) {
          svgEl.classList.remove("open");
          renderHud(null);
          return;
        }

        if (forceRefreshBBox || !cachedCamBBox) {
          const bb = await bridge.get2DCameraBBox();
          if (bb) {
            cachedCamBBox = bb;
            isIn3DView = false;
          } else {
            isIn3DView = true;
            svgEl.classList.remove("open");
            svgEl.innerHTML = "";
            renderHud(rect);
            return;
          }
        }

        svgEl.classList.add("open");
        renderHud(rect);

        const bbox = cachedCamBBox;
        const W = rect.width;
        const H = rect.height;

        // Self-calibrate X mirror direction from live cursor
        let xInv = !bridge.isTopView;
        const spanX = bbox.maxX - bbox.minX;
        const cursor = bridge.lastCursorMm;
        if (cursor && Number.isFinite(cursor.mouseX) && spanX !== 0) {
          const curRelX = (cursor.mouseX - rect.left) / W;
          const predNorm = (cursor.x * MM_TO_MIL - bbox.minX) / spanX;
          const predInv = (bbox.maxX - cursor.x * MM_TO_MIL) / spanX;
          if (Math.abs(predInv - curRelX) + 0.02 < Math.abs(predNorm - curRelX)) xInv = true;
          else if (Math.abs(predNorm - curRelX) + 0.02 < Math.abs(predInv - curRelX)) xInv = false;
        } else {
          xInv = lastXInverted;
        }
        lastXInverted = xInv;

        const parts = [];

        // 1. Draw all saved measurements (each with its own distinct color!)
        if (annotationsVisible && measurements.length > 0) {
          for (const seg of measurements) {
            buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, {
              isDraft: false,
              isHighlighted: hoverHighlightId === seg.id
            });
          }
        }

        // 2. Draw active picking state (aiming crosshair OR live rubber-band draft)
        if (pickingActive) {
          const nextPal = getNextPalette();
          if (!draftStartMm) {
            if (cursor) {
              const cp = pcbMmToScreenPx(cursor.x, cursor.y, bbox, rect, xInv);
              const d = formatCoordData(cursor, null, coordUnit);
              const lbl = `#${nextSeq}  X ${d.xStr}  Y ${d.yStr} ${d.unit}`;
              const boxW = lbl.length * 6.9 + 14;
              const lx = Math.min(W - boxW - 10, Math.max(10, cp.x + 14));
              const ly = Math.max(26, cp.y - 14);
              parts.push(
                `<line x1="0" y1="${cp.y.toFixed(1)}" x2="${W}" y2="${cp.y.toFixed(1)}" stroke="${nextPal.guide}" stroke-width="1" stroke-dasharray="5 4"/>`,
                `<line x1="${cp.x.toFixed(1)}" y1="0" x2="${cp.x.toFixed(1)}" y2="${H}" stroke="${nextPal.guide}" stroke-width="1" stroke-dasharray="5 4"/>`,
                `<circle cx="${cp.x.toFixed(1)}" cy="${cp.y.toFixed(1)}" r="4.5" fill="none" stroke="${nextPal.stroke}" stroke-width="1.8"/>`,
                `<rect x="${lx.toFixed(1)}" y="${(ly - 15).toFixed(1)}" width="${boxW.toFixed(1)}" height="20" rx="4" fill="rgba(15,23,42,0.9)" stroke="${nextPal.stroke}" stroke-width="1.1"/>`,
                `<text x="${(lx + 7).toFixed(1)}" y="${(ly - 1).toFixed(1)}" fill="#f8fafc" font-size="11" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(lbl)}</text>`
              );
            }
          } else {
            const endObj = cursor
              ? snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {
                  autoSnap,
                  shiftKey: shiftDown,
                  altKey: altDown
                })
              : null;
            if (endObj) {
              buildSegmentSvg(
                parts,
                { seq: nextSeq, colorIdx: nextSeq - 1, start: draftStartMm, end: endObj },
                bbox,
                rect,
                xInv,
                W,
                H,
                { isDraft: true, isHighlighted: false }
              );
            } else {
              const p0 = pcbMmToScreenPx(draftStartMm.x, draftStartMm.y, bbox, rect, xInv);
              parts.push(
                `<circle cx="${p0.x.toFixed(1)}" cy="${p0.y.toFixed(1)}" r="6" fill="${nextPal.soft}" stroke="${nextPal.stroke}" stroke-width="1.8"/>`
              );
            }
          }
        }

        svgEl.innerHTML = parts.join("");
      }

      function scheduleDraw(refreshBBox) {
        if (refreshBBox) {
          if (bboxRaf) return;
          bboxRaf = requestAnimationFrame(() => {
            bboxRaf = 0;
            drawOverlay(true);
          });
        } else {
          if (renderRaf) return;
          renderRaf = requestAnimationFrame(() => {
            renderRaf = 0;
            drawOverlay(false);
          });
        }
      }

      /* ===== Actions ===== */
      async function activatePicking() {
        if (!bridge.bus || !bridge.getCanvas()) {
          ui.toast("3D 引擎尚未就绪，请等待页面加载完成");
          return;
        }
        const res = await bridge.ensure2DMode();
        if (res.bbox) {
          cachedCamBBox = res.bbox;
          isIn3DView = false;
        }
        if (res.switched) {
          ui.toast("已自动切至 2D 视图，左键连续点击可留下多条不同颜色测量");
        } else {
          ui.toast("多次测距已开启：点起点→点终点自动留存，继续点画下一条（Esc 结束取点）");
        }
        pickingActive = true;
        annotationsVisible = true;
        draftStartMm = null;
        const canvas = bridge.getCanvas();
        if (canvas) canvas.style.cursor = "crosshair";
        bridge.rpc("/engine/measure/deactive", { clearContent: true }, 500).catch(() => {});
        updateDockBadge();
        syncListCard();
        scheduleDraw(true);
      }

      async function deactivatePicking(opts) {
        const { clearAll = false, silent = false } = opts || {};
        pickingActive = false;
        draftStartMm = null;
        const canvas = bridge.getCanvas();
        if (canvas) canvas.style.cursor = "";
        if (clearAll) {
          measurements = [];
          nextSeq = 1;
          hoverHighlightId = null;
        }
        if (engineRulerOn && clearAll) {
          engineRulerOn = false;
          await bridge.rpc("/engine/scene/setOpenRuler", false).catch(() => {});
          await bridge.requestRender();
        }
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
        if (!silent) {
          ui.toast(
            measurements.length > 0
              ? `已结束取点（画布保留 ${measurements.length} 条彩色标注，随时可点「清空」）`
              : "已退出测距模式"
          );
        }
      }

      function removeMeasurement(id) {
        measurements = measurements.filter((m) => m.id !== id);
        if (hoverHighlightId === id) hoverHighlightId = null;
        if (measurements.length === 0) nextSeq = 1;
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
      }

      function clearAllMeasurements() {
        draftStartMm = null;
        measurements = [];
        nextSeq = 1;
        hoverHighlightId = null;
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
        ui.toast("已清空全部测量标注");
      }

      function undoLast() {
        if (draftStartMm) {
          draftStartMm = null;
          scheduleDraw(false);
          ui.toast("已取消当前未完成起点");
          return;
        }
        if (measurements.length > 0) {
          const removed = measurements.pop();
          if (measurements.length === 0) nextSeq = 1;
          updateDockBadge();
          syncListCard();
          scheduleDraw(false);
          ui.toast(`已撤销测量 #${removed.seq}`);
        }
      }

      async function copyMeasurements(list) {
        const arr = list && list.length ? list : measurements;
        if (arr.length === 0) {
          ui.toast("当前没有可复制的测量记录");
          return;
        }
        const lines = arr.map((m) => {
          const d0 = formatCoordData(m.start, null, coordUnit);
          const d1 = formatCoordData(m.end, m.start, coordUnit);
          return `#${m.seq} 直线=${d1.distStr}${d1.unit} (ΔX=${d1.dxStr}, ΔY=${d1.dyStr}, 角度=${d1.angStr}) | 起点(${d0.xStr},${d0.yStr}) -> 终点(${d1.xStr},${d1.yStr})`;
        });
        const text = lines.join("\n");
        try {
          await navigator.clipboard.writeText(text);
          ui.toast(arr.length === 1 ? `已复制 #${arr[0].seq} 测量结果` : `已复制全部 ${arr.length} 条测量结果`);
        } catch {
          ui.toast("剪贴板不可用：" + lines[0]);
        }
      }

      /* ===== Button Bindings ===== */
      btnUnit.addEventListener("click", async () => {
        coordUnit = coordUnit === "mm" ? "mil" : "mm";
        storage.set("unit", coordUnit);
        if (engineRulerOn) {
          await bridge.rpc("/engine/scene/setUnit", coordUnit).catch(() => {});
          await bridge.requestRender();
        }
        syncListCard();
        scheduleDraw(false);
      });

      btnSnap.addEventListener("click", () => {
        autoSnap = !autoSnap;
        storage.set("autoSnap", autoSnap);
        scheduleDraw(false);
        ui.toast(autoSnap ? "已开启水平/垂直自动吸附（按住 Alt 临时自由角度）" : "已关闭自动吸附（按住 Shift 仍可锁 0°/45°/90°）");
      });

      btnRuler.addEventListener("click", async () => {
        engineRulerOn = !engineRulerOn;
        await bridge.rpc("/engine/scene/setUnit", coordUnit).catch(() => {});
        await bridge.rpc("/engine/scene/setOpenRuler", engineRulerOn).catch(() => {});
        await bridge.requestRender();
        renderHud(syncSvgRect());
        ui.toast(engineRulerOn ? `已开启画布边缘刻度标尺 (${coordUnit})` : "已关闭画布边缘刻度标尺");
      });

      btnUndo.addEventListener("click", () => undoLast());
      btnCopy.addEventListener("click", () => copyMeasurements(measurements));
      btnClear.addEventListener("click", () => clearAllMeasurements());
      btnExit.addEventListener("click", () => deactivatePicking({ clearAll: false }));

      btnMlVis.addEventListener("click", () => {
        annotationsVisible = !annotationsVisible;
        syncListCard();
        scheduleDraw(false);
      });

      btnMlCollapse.addEventListener("click", () => {
        listCollapsed = !listCollapsed;
        syncListCard();
      });

      btnMlClearAll.addEventListener("click", () => clearAllMeasurements());

      /* ===== Canvas & Keyboard Listeners ===== */
      function onCanvasPointerDown(e) {
        if (!pickingActive) return;
        if (e.button === 0) {
          pointerDownPos = { x: e.clientX, y: e.clientY };
        } else if (e.button === 2) {
          rightDownPos = { x: e.clientX, y: e.clientY };
        }
      }

      function onCanvasPointerUp(e) {
        if (!pickingActive) return;

        // Right-click (without drag): cancel current draft point first
        if (e.button === 2 && rightDownPos) {
          const movedR = Math.hypot(e.clientX - rightDownPos.x, e.clientY - rightDownPos.y);
          rightDownPos = null;
          if (movedR < 5 && draftStartMm) {
            draftStartMm = null;
            scheduleDraw(false);
            ui.toast("已取消当前未完成起点");
          }
          return;
        }

        if (e.button !== 0 || !pointerDownPos) return;
        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        pointerDownPos = null;
        if (moved >= 5 || isIn3DView) return; // Panning >=5px never drops a point!

        const cursor = bridge.lastCursorMm;
        if (!cursor) return;

        if (!draftStartMm) {
          // Click 1: start a new measurement in next distinct color
          draftStartMm = { x: cursor.x, y: cursor.y };
          scheduleDraw(false);
        } else {
          // Click 2: commit snapped measurement and immediately get ready for next one!
          const rect = syncSvgRect();
          const snapped = snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {
            autoSnap,
            shiftKey: e.shiftKey || shiftDown,
            altKey: e.altKey || altDown
          });
          const seq = nextSeq++;
          const colorIdx = seq - 1;
          const rec = {
            id: `${Date.now()}_${seq}`,
            seq,
            colorIdx,
            start: { x: draftStartMm.x, y: draftStartMm.y },
            end: snapped
          };
          measurements.push(rec);
          draftStartMm = null;
          annotationsVisible = true;

          const d = formatCoordData(rec.end, rec.start, coordUnit);
          const pal = getPaletteByIdx(colorIdx);
          updateDockBadge();
          syncListCard();
          scheduleDraw(false);
          ui.toast(`已留存 #${seq} (${pal.name})：${d.distStr} ${d.unit} · 继续点击可测下一条`);
        }
      }

      function onCanvasPointerMove(e) {
        if (e.buttons !== 0 && shouldRenderOverlay()) {
          scheduleDraw(true);
        }
      }

      function onCanvasWheel() {
        if (shouldRenderOverlay()) scheduleDraw(true);
      }

      function onCanvasContextMenu(e) {
        if (pickingActive && draftStartMm) {
          e.preventDefault();
        }
      }

      function attachCanvas(canvas) {
        if (boundCanvas === canvas) return;
        detachCanvas();
        if (!canvas) return;
        boundCanvas = canvas;
        canvas.addEventListener("pointerdown", onCanvasPointerDown, true);
        canvas.addEventListener("pointerup", onCanvasPointerUp, true);
        canvas.addEventListener("pointermove", onCanvasPointerMove, true);
        canvas.addEventListener("wheel", onCanvasWheel, { passive: true });
        canvas.addEventListener("contextmenu", onCanvasContextMenu, true);

        if (typeof ResizeObserver === "function") {
          resizeObserver = new ResizeObserver(() => {
            if (shouldRenderOverlay()) scheduleDraw(true);
          });
          resizeObserver.observe(canvas);
        }
        if (pickingActive) canvas.style.cursor = "crosshair";
      }

      function detachCanvas() {
        if (!boundCanvas) return;
        boundCanvas.removeEventListener("pointerdown", onCanvasPointerDown, true);
        boundCanvas.removeEventListener("pointerup", onCanvasPointerUp, true);
        boundCanvas.removeEventListener("pointermove", onCanvasPointerMove, true);
        boundCanvas.removeEventListener("wheel", onCanvasWheel);
        boundCanvas.removeEventListener("contextmenu", onCanvasContextMenu, true);
        if (boundCanvas.style.cursor === "crosshair") boundCanvas.style.cursor = "";
        boundCanvas = null;
        if (resizeObserver) {
          resizeObserver.disconnect();
          resizeObserver = null;
        }
      }

      function onKeyDown(e) {
        if (e.key === "Shift" && !shiftDown) {
          shiftDown = true;
          if (pickingActive && draftStartMm) scheduleDraw(false);
        }
        if (e.key === "Alt" && !altDown) {
          altDown = true;
          if (pickingActive && draftStartMm) scheduleDraw(false);
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
          if (pickingActive && (draftStartMm || measurements.length > 0)) {
            e.preventDefault();
            undoLast();
          }
        }
        if (e.key === "Escape" && pickingActive) {
          e.preventDefault();
          if (draftStartMm) {
            draftStartMm = null;
            scheduleDraw(false);
            ui.toast("已取消当前未完成起点（再按 Esc 结束取点）");
          } else {
            deactivatePicking({ clearAll: false });
          }
        }
      }

      function onKeyUp(e) {
        if (e.key === "Shift" && shiftDown) {
          shiftDown = false;
          if (pickingActive && draftStartMm) scheduleDraw(false);
        }
        if (e.key === "Alt" && altDown) {
          altDown = false;
          if (pickingActive && draftStartMm) scheduleDraw(false);
        }
      }

      function onWindowResize() {
        if (shouldRenderOverlay()) scheduleDraw(true);
      }

      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
      window.addEventListener("resize", onWindowResize);

      // Attach to current canvas and react to SPA canvas remounts / engine events
      attachCanvas(bridge.getCanvas());
      const offCanvas = bus.on("engine:canvasChanged", (c) => attachCanvas(c));
      const offMouse = bus.on("engine:mouseMoved", () => {
        if (pickingActive) scheduleDraw(false);
      });
      const offCam = bus.on("engine:cameraUpdate", () => {
        if (shouldRenderOverlay()) scheduleDraw(true);
      });
      const offMode = bus.on("camera:mode", () => {
        if (shouldRenderOverlay()) scheduleDraw(true);
      });
      const offSide = bus.on("camera:side", () => {
        if (shouldRenderOverlay()) scheduleDraw(true);
      });

      return {
        isActive: () => pickingActive,
        activate: () => activatePicking(),
        deactivate: (opts) => deactivatePicking(opts),
        toggle: () => (pickingActive ? deactivatePicking({ clearAll: false }) : activatePicking()),
        clearAll: () => clearAllMeasurements(),
        getMeasurements: () => measurements.slice(),
        destroy() {
          deactivatePicking({ clearAll: true, silent: true });
          detachCanvas();
          offCanvas();
          offMouse();
          offCam();
          offMode();
          offSide();
          window.removeEventListener("keydown", onKeyDown);
          window.removeEventListener("keyup", onKeyUp);
          window.removeEventListener("resize", onWindowResize);
          svgEl.remove();
          hudEl.remove();
          listCardEl.remove();
        }
      };
    }
  };

  if (global.DFMPlatform && typeof global.DFMPlatform.registerModule === "function") {
    global.DFMPlatform.registerModule(measureModuleDef);
  } else {
    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];
    global.__DFM_PENDING_MODULES__.push(measureModuleDef);
  }
})(window);

  })(pageWin);

  // If user previously applied hot-updated modules, apply cached hot overrides on startup
  const hotCache = GM_getValue(CACHE_KEY, null);
  if (hotCache && Array.isArray(hotCache.modules)) {
    if (hotCache.css) injectCss(hotCache.css);
    for (const m of hotCache.modules) {
      if (m && m.code) execInPage(m.code, `hot-cache/${m.id}.js`);
    }
  }
})();
