// ==UserScript==
// @name         SMT DFM ERP 增强插件平台（GitHub Wiki 插件市场 · 独立版）
// @namespace    https://github.com/qpyfy/DFM
// @version      2.2.4
// @description  嘉立创内网 ERP 增强插件平台：主程序与功能彻底解耦，内置 GitHub Wiki 插件市场（qpyfy/DFM/wiki），用户自主挑选安装与单独升级各功能插件。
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
// @connect      github.com
// @connect      *
// ==/UserScript==

(function () {
  "use strict";

  const DEFAULT_CORE_BASE_URL = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const DEFAULT_REGISTRY_URL = "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md";
  const CORE_MIRRORS = [
    "https://raw.githubusercontent.com/qpyfy/DFM/main/src",
    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src",
    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src"
  ];
  const PLUGINS_KEY = "dfmp_tm_installed_plugins_v2";
  const CORE_CACHE_KEY = "dfmp_tm_standalone_core_v2";
  const CORE_URL_KEY = "dfmp_tm_core_url_v2";
  const REG_URL_KEY = "dfmp_tm_registry_url_v2";
  const KV_PREFIX = "dfmp_kv_";
  const BUILTIN_CORE_VERSION = "2.2.4";
  const pageWin = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;

  const BUILTIN_CSS = "/* SMT DFM ERP Plugin Platform — Low-Profile Adaptive Glass UI (v1.2.0)\n * Design principles:\n * - Subtle & unobtrusive when idle (translucent light glass, low opacity until hovered)\n * - Compact icon-first dock + edge-snap collapse (34px pill) + overflow popover for 10+ plugins\n * - Quick Command Palette (Alt+K) + Unified Side Panel Slot for future heavy modules\n * - 100% namespaced (.dfmp-*) to guarantee zero collision with JLC ERP styles\n */\n\n#dfm-platform-root {\n  --dfmp-glass: rgba(255, 255, 255, 0.78);\n  --dfmp-glass-strong: rgba(255, 255, 255, 0.95);\n  --dfmp-glass-border: rgba(15, 23, 42, 0.11);\n  --dfmp-glass-shadow: 0 4px 16px rgba(15, 23, 42, 0.09), 0 1px 3px rgba(15, 23, 42, 0.06);\n  --dfmp-glass-shadow-lg: 0 14px 36px rgba(15, 23, 42, 0.18), 0 2px 8px rgba(15, 23, 42, 0.08);\n  --dfmp-ink: #1e293b;\n  --dfmp-ink-2: #64748b;\n  --dfmp-ink-3: #94a3b8;\n  --dfmp-hover: rgba(15, 23, 42, 0.06);\n  --dfmp-accent: #2563eb;\n  --dfmp-accent-solid: #2563eb;\n  --dfmp-accent-soft: rgba(37, 99, 235, 0.11);\n  --dfmp-accent-hover: #1d4ed8;\n  --dfmp-ok: #059669;\n  --dfmp-warn: #d97706;\n  --dfmp-err: #ef4444;\n  --dfmp-surface: #ffffff;\n  --dfmp-surface-2: #f8fafc;\n  --dfmp-surface-card: #ffffff;\n  --dfmp-surface-subtle: rgba(15, 23, 42, 0.04);\n  --dfmp-border-light: #e2e8f0;\n  --dfmp-border-strong: #cbd5e1;\n  --dfmp-btn-bg: rgba(255, 255, 255, 0.85);\n  --dfmp-btn-hover: #f1f5f9;\n  --dfmp-input-bg: #ffffff;\n  --dfmp-tag-bg: #eff6ff;\n  --dfmp-tag-border: #bfdbfe;\n  --dfmp-tag-ink: #1d4ed8;\n  --dfmp-toast-bg: rgba(17, 24, 39, 0.95);\n  --dfmp-toast-ink: #ffffff;\n  --dfmp-toast-border: rgba(255, 255, 255, 0.16);\n  --dfmp-toast-shadow: 0 16px 38px rgba(0, 0, 0, 0.32), 0 4px 12px rgba(0, 0, 0, 0.18);\n  --dfmp-font: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif;\n  --dfmp-mono: Consolas, \"SFMono-Regular\", Menlo, Monaco, monospace;\n  position: fixed;\n  inset: 0;\n  z-index: 99990;\n  pointer-events: none;\n  font-family: var(--dfmp-font);\n  font-size: 12.5px;\n  line-height: 1.4;\n  color: var(--dfmp-ink);\n  -webkit-font-smoothing: antialiased;\n}\n\n#dfm-platform-root.theme-dark {\n  --dfmp-glass: rgba(15, 23, 42, 0.74);\n  --dfmp-glass-strong: rgba(15, 23, 42, 0.93);\n  --dfmp-glass-border: rgba(148, 163, 184, 0.24);\n  --dfmp-glass-shadow: 0 6px 20px rgba(2, 6, 23, 0.36);\n  --dfmp-glass-shadow-lg: 0 18px 44px rgba(2, 6, 23, 0.50);\n  --dfmp-ink: #f1f5f9;\n  --dfmp-ink-2: #94a3b8;\n  --dfmp-ink-3: #64748b;\n  --dfmp-hover: rgba(255, 255, 255, 0.09);\n  --dfmp-accent: #60a5fa;\n  --dfmp-accent-solid: #2563eb;\n  --dfmp-accent-soft: rgba(59, 130, 246, 0.24);\n  --dfmp-ok: #34d399;\n  --dfmp-warn: #fbbf24;\n  --dfmp-surface: #0f172a;\n  --dfmp-surface-2: #162033;\n  --dfmp-surface-card: #1e293b;\n  --dfmp-surface-subtle: rgba(255, 255, 255, 0.06);\n  --dfmp-border-light: rgba(148, 163, 184, 0.20);\n  --dfmp-border-strong: rgba(148, 163, 184, 0.34);\n  --dfmp-btn-bg: rgba(255, 255, 255, 0.07);\n  --dfmp-btn-hover: rgba(255, 255, 255, 0.13);\n  --dfmp-input-bg: #1e293b;\n  --dfmp-tag-bg: rgba(37, 99, 235, 0.24);\n  --dfmp-tag-border: rgba(96, 165, 250, 0.42);\n  --dfmp-tag-ink: #93c5fd;\n  --dfmp-toast-bg: rgba(255, 255, 255, 0.96);\n  --dfmp-toast-ink: #0f172a;\n  --dfmp-toast-border: rgba(15, 23, 42, 0.14);\n  --dfmp-toast-shadow: 0 18px 42px rgba(0, 0, 0, 0.55), 0 4px 12px rgba(0, 0, 0, 0.30);\n}\n\n#dfm-platform-root *,\n#dfm-platform-root *::before,\n#dfm-platform-root *::after {\n  box-sizing: border-box;\n}\n\n/* ===== Ultra-Compact Low-Profile Floating Dock (v2.2.0) ===== */\n.dfmp-dock {\n  position: fixed;\n  top: 64px;\n  right: 12px;\n  z-index: 99995;\n  pointer-events: auto;\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  padding: 3px 4px;\n  border-radius: 10px;\n  background: var(--dfmp-glass);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow);\n  backdrop-filter: blur(12px) saturate(140%);\n  -webkit-backdrop-filter: blur(12px) saturate(140%);\n  user-select: none;\n  opacity: 0.44;\n  transition: opacity 0.2s ease, background 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;\n}\n\n.dfmp-dock:hover,\n.dfmp-dock:focus-within,\n.dfmp-dock.engaged {\n  opacity: 1;\n  background: var(--dfmp-glass-strong);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n}\n\n.dfmp-dock.vertical {\n  flex-direction: column;\n  padding: 4px 3px;\n}\n\n.dfmp-dock.vertical .dfmp-dock-modules {\n  flex-direction: column;\n}\n\n.dfmp-dock.vertical .dfmp-dock-sep {\n  width: 14px;\n  height: 1px;\n  margin: 2px 0;\n}\n\n.dfmp-dock.collapsed {\n  padding: 2px;\n  border-radius: 99px;\n  opacity: 0.38;\n}\n\n.dfmp-dock.collapsed:hover,\n.dfmp-dock.collapsed.engaged {\n  opacity: 0.96;\n}\n\n.dfmp-dock.collapsed .dfmp-dock-modules,\n.dfmp-dock.collapsed .dfmp-dock-sep,\n.dfmp-dock.collapsed .dfmp-dock-extra {\n  display: none !important;\n}\n\n.dfmp-dock-handle {\n  position: relative;\n  width: 24px;\n  height: 24px;\n  border-radius: 7px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  cursor: grab;\n  color: var(--dfmp-ink-2);\n  transition: background 0.15s, color 0.15s;\n}\n\n.dfmp-dock-handle svg { width: 12px; height: 12px; }\n\n.dfmp-dock-handle:hover {\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink);\n}\n\n.dfmp-dock-handle:active {\n  cursor: grabbing;\n}\n\n.dfmp-dock.collapsed .dfmp-dock-handle {\n  border-radius: 99px;\n}\n\n.dfmp-status-dot {\n  position: absolute;\n  right: 3px;\n  bottom: 3px;\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--dfmp-warn);\n  border: 1px solid var(--dfmp-glass-strong);\n  transition: background 0.2s;\n}\n\n.dfmp-status-dot.ready {\n  background: var(--dfmp-ok);\n}\n\n.dfmp-dock-sep {\n  width: 1px;\n  height: 14px;\n  background: var(--dfmp-glass-border);\n  margin: 0 2px;\n  flex: 0 0 auto;\n}\n\n.dfmp-dock-modules {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n}\n\n.dfmp-dock-extra {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n}\n\n.dfmp-dock.vertical .dfmp-dock-extra {\n  flex-direction: column;\n}\n\n/* Featherweight Icon Tool Button (26x26px) */\n.dfmp-icon-btn {\n  position: relative;\n  width: 26px;\n  height: 26px;\n  padding: 0;\n  border: 1px solid transparent;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--dfmp-ink);\n  font-family: inherit;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  transition: background 0.14s, color 0.14s, border-color 0.14s, transform 0.1s;\n}\n\n.dfmp-icon-btn:hover {\n  background: var(--dfmp-hover);\n  color: var(--dfmp-accent);\n}\n\n.dfmp-icon-btn.active {\n  background: var(--dfmp-accent-soft);\n  border-color: rgba(37, 99, 235, 0.35);\n  color: var(--dfmp-accent);\n}\n\n.dfmp-icon-btn svg {\n  width: 13.5px;\n  height: 13.5px;\n  flex: 0 0 auto;\n}\n\n/* Subtle Hover Tooltip (never takes up layout width!) */\n.dfmp-icon-btn[data-tip]::after {\n  content: attr(data-tip);\n  position: absolute;\n  bottom: calc(100% + 7px);\n  left: 50%;\n  transform: translateX(-50%) translateY(3px);\n  padding: 4px 8px;\n  border-radius: 6px;\n  background: rgba(15, 23, 42, 0.92);\n  color: #f8fafc;\n  font-size: 11px;\n  font-weight: 500;\n  white-space: nowrap;\n  pointer-events: none;\n  opacity: 0;\n  transition: opacity 0.14s ease, transform 0.14s ease;\n  box-shadow: 0 4px 12px rgba(2, 6, 23, 0.25);\n  z-index: 99999;\n}\n\n.dfmp-dock.vertical .dfmp-icon-btn[data-tip]::after {\n  bottom: auto;\n  top: 50%;\n  left: auto;\n  right: calc(100% + 8px);\n  transform: translateY(-50%) translateX(3px);\n}\n\n.dfmp-dock.snap-left.vertical .dfmp-icon-btn[data-tip]::after {\n  right: auto;\n  left: calc(100% + 8px);\n  transform: translateY(-50%) translateX(-3px);\n}\n\n.dfmp-icon-btn[data-tip]:hover::after {\n  opacity: 1;\n  transform: translateX(-50%) translateY(0);\n}\n\n.dfmp-dock.vertical .dfmp-icon-btn[data-tip]:hover::after {\n  transform: translateY(-50%) translateX(0);\n}\n\n.dfmp-btn-badge {\n  display: none;\n  position: absolute;\n  top: -3px;\n  right: -3px;\n  min-width: 15px;\n  height: 15px;\n  padding: 0 4px;\n  border-radius: 99px;\n  background: #f97316;\n  color: #ffffff;\n  font-size: 9.5px;\n  font-weight: 700;\n  line-height: 15px;\n  text-align: center;\n  font-family: var(--dfmp-mono);\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);\n}\n\n.dfmp-btn-badge.show {\n  display: inline-block;\n}\n\n.dfmp-update-dot {\n  display: none;\n  position: absolute;\n  top: 4px;\n  right: 4px;\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: #f97316;\n  box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.28);\n}\n\n.dfmp-update-dot.show {\n  display: block;\n  animation: dfmp-pulse 1.8s infinite;\n}\n\n@keyframes dfmp-pulse {\n  0%, 100% { box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.32); }\n  50% { box-shadow: 0 0 0 5px rgba(249, 115, 22, 0.06); }\n}\n\n/* ===== Overflow Tool Grid Popover (scales cleanly to 10+ plugins!) ===== */\n.dfmp-popover {\n  position: fixed;\n  z-index: 99996;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  width: 268px;\n  max-height: 62vh;\n  border-radius: 12px;\n  background: var(--dfmp-glass-strong);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(14px);\n  -webkit-backdrop-filter: blur(14px);\n  overflow: hidden;\n  user-select: none;\n}\n\n.dfmp-popover.open {\n  display: flex;\n}\n\n.dfmp-pop-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 8px 11px;\n  border-bottom: 1px solid var(--dfmp-glass-border);\n  font-size: 11.5px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n\n.dfmp-pop-body {\n  padding: 8px;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.dfmp-pop-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 7px 9px;\n  border-radius: 8px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--dfmp-ink);\n  font-size: 12px;\n  font-family: inherit;\n  cursor: pointer;\n  text-align: left;\n  width: 100%;\n  transition: background 0.14s, border-color 0.14s;\n}\n\n.dfmp-pop-item:hover {\n  background: var(--dfmp-hover);\n}\n\n.dfmp-pop-item.active {\n  background: var(--dfmp-accent-soft);\n  border-color: rgba(37, 99, 235, 0.28);\n  color: var(--dfmp-accent);\n  font-weight: 600;\n}\n\n.dfmp-pop-item-left {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n\n.dfmp-pop-item-left svg {\n  width: 14px;\n  height: 14px;\n  flex: 0 0 auto;\n}\n\n.dfmp-pop-kbd {\n  font-family: var(--dfmp-mono);\n  font-size: 10px;\n  padding: 1px 5px;\n  border-radius: 4px;\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-pop-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 7px 10px;\n  border-top: 1px solid var(--dfmp-glass-border);\n  font-size: 11px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-pop-link {\n  border: none;\n  background: transparent;\n  color: var(--dfmp-accent);\n  font-size: 11.5px;\n  font-weight: 600;\n  cursor: pointer;\n  font-family: inherit;\n  padding: 2px 4px;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.dfmp-ico {\n  width: 14px;\n  height: 14px;\n  flex: 0 0 auto;\n  display: inline-block;\n  vertical-align: middle;\n}\n.dfmp-ico-sm { width: 12px; height: 12px; }\n.dfmp-ico-xs { width: 10px; height: 10px; }\n\n.dfmp-pop-link:hover {\n  text-decoration: underline;\n}\n\n/* ===== Quick Command Palette (Alt + K — zero permanent footprint!) ===== */\n.dfmp-cmd-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 99998;\n  display: none;\n  align-items: flex-start;\n  justify-content: center;\n  padding-top: 14vh;\n  background: rgba(15, 23, 42, 0.26);\n  backdrop-filter: blur(2px);\n  pointer-events: auto;\n}\n\n.dfmp-cmd-backdrop.open {\n  display: flex;\n}\n\n.dfmp-cmd-box {\n  width: 440px;\n  max-width: 92vw;\n  border-radius: 12px;\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  border: 1px solid var(--dfmp-border-strong);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  overflow: hidden;\n  display: flex;\n  flex-direction: column;\n}\n\n.dfmp-cmd-input-wrap {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 12px;\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-cmd-input {\n  flex: 1;\n  border: none;\n  outline: none;\n  font-size: 13px;\n  color: var(--dfmp-ink);\n  background: transparent;\n  font-family: inherit;\n}\n\n.dfmp-cmd-list {\n  max-height: 300px;\n  overflow-y: auto;\n  padding: 6px;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.dfmp-cmd-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 8px 10px;\n  border-radius: 7px;\n  cursor: pointer;\n  font-size: 12.5px;\n  color: var(--dfmp-ink);\n}\n\n.dfmp-cmd-row:hover,\n.dfmp-cmd-row.selected {\n  background: var(--dfmp-accent-soft);\n  color: var(--dfmp-accent);\n}\n\n.dfmp-cmd-foot {\n  padding: 6px 12px;\n  background: var(--dfmp-surface-2);\n  border-top: 1px solid var(--dfmp-border-light);\n  font-size: 11px;\n  color: var(--dfmp-ink-2);\n  display: flex;\n  justify-content: space-between;\n}\n\n/* ===== Unified Right Side Panel Slot (syncs with light/dark glass theme) ===== */\n.dfmp-side-slot {\n  position: fixed;\n  top: 56px;\n  right: 54px;\n  width: 368px;\n  max-width: calc(100vw - 72px);\n  max-height: calc(100vh - 80px);\n  z-index: 99993;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  border-radius: 12px;\n  background: var(--dfmp-glass-strong);\n  color: var(--dfmp-ink);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  overflow: hidden;\n}\n\n.dfmp-side-slot.open {\n  display: flex;\n}\n\n.dfmp-side-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 10px 12px;\n  background: var(--dfmp-surface-2);\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-side-title {\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dfmp-side-body {\n  flex: 1 1 auto;\n  overflow-y: auto;\n  padding: 10px 12px;\n}\n\n/* ===== High-Visibility Toast (Below ERP 2D/3D Bar, Inverted Contrast, Unmissable!) ===== */\n.dfmp-toast {\n  position: fixed;\n  top: 158px;\n  left: 50%;\n  transform: translateX(-50%) translateY(-10px) scale(0.94);\n  z-index: 99999;\n  pointer-events: none;\n  opacity: 0;\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  min-height: 44px;\n  padding: 11px 20px;\n  border-radius: 12px;\n  background: var(--dfmp-toast-bg);\n  border: 1px solid var(--dfmp-toast-border);\n  color: var(--dfmp-toast-ink);\n  font-size: 14px;\n  font-weight: 600;\n  line-height: 1.45;\n  letter-spacing: 0.01em;\n  box-shadow: var(--dfmp-toast-shadow);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);\n  max-width: min(560px, 86vw);\n  white-space: normal;\n  word-break: break-word;\n}\n\n.dfmp-toast.show {\n  opacity: 1;\n  transform: translateX(-50%) translateY(0) scale(1);\n}\n\n.dfmp-toast-ico {\n  width: 18px;\n  height: 18px;\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n.dfmp-toast-ico svg { width: 18px; height: 18px; }\n.dfmp-toast-ico.is-ok { color: #34d399; }\n.dfmp-toast-ico.is-warn { color: #fbbf24; }\n.dfmp-toast-ico.is-info { color: #60a5fa; }\n#dfm-platform-root.theme-dark .dfmp-toast-ico.is-ok { color: #059669; }\n#dfm-platform-root.theme-dark .dfmp-toast-ico.is-warn { color: #d97706; }\n#dfm-platform-root.theme-dark .dfmp-toast-ico.is-info { color: #2563eb; }\n\n/* ===== Update Prompt Card (Bottom-Right, syncs with theme) ===== */\n.dfmp-update-card {\n  position: fixed;\n  right: 18px;\n  bottom: 18px;\n  width: 342px;\n  max-width: calc(100vw - 32px);\n  z-index: 99997;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  gap: 8px;\n  padding: 12px 14px;\n  border-radius: 12px;\n  background: var(--dfmp-glass-strong);\n  color: var(--dfmp-ink);\n  border: 1px solid var(--dfmp-tag-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  animation: dfmp-slide-up 0.2s ease;\n}\n\n.dfmp-update-card.open {\n  display: flex;\n}\n\n@keyframes dfmp-slide-up {\n  from { opacity: 0; transform: translateY(12px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n\n.dfmp-uc-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.dfmp-uc-title {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n\n.dfmp-uc-ver {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 7px;\n  border-radius: 99px;\n  background: rgba(234, 88, 12, 0.14);\n  border: 1px solid rgba(251, 146, 60, 0.45);\n  color: #ea580c;\n  font-family: var(--dfmp-mono);\n  font-size: 10.5px;\n  font-weight: 700;\n}\n\n.dfmp-uc-changelog {\n  font-size: 12px;\n  color: var(--dfmp-ink);\n  line-height: 1.5;\n  background: var(--dfmp-surface-2);\n  border: 1px solid var(--dfmp-border-light);\n  border-radius: 8px;\n  padding: 8px 10px;\n  max-height: 136px;\n  overflow-y: auto;\n}\n\n.dfmp-uc-change-item {\n  margin-top: 4px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n  display: flex;\n  align-items: baseline;\n  gap: 5px;\n}\n\n.dfmp-uc-badge-add {\n  padding: 0 5px;\n  border-radius: 4px;\n  background: rgba(16, 185, 129, 0.15);\n  color: var(--dfmp-ok);\n  font-size: 10.5px;\n  font-weight: 700;\n  flex: 0 0 auto;\n}\n\n.dfmp-uc-badge-upd {\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dfmp-tag-bg);\n  color: var(--dfmp-tag-ink);\n  font-size: 10.5px;\n  font-weight: 700;\n  flex: 0 0 auto;\n}\n\n.dfmp-uc-actions {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 6px;\n}\n\n.dfmp-uc-link-btn {\n  margin-right: auto;\n  border: none;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 11.5px;\n  cursor: pointer;\n  padding: 2px 4px;\n  font-family: inherit;\n}\n\n.dfmp-uc-link-btn:hover {\n  color: var(--dfmp-ink);\n  text-decoration: underline;\n}\n\n/* ===== Platform Manager & Marketplace Modal ===== */\n.dfmp-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 99998;\n  display: none;\n  align-items: center;\n  justify-content: center;\n  background: rgba(15, 23, 42, 0.38);\n  backdrop-filter: blur(3px);\n  pointer-events: auto;\n}\n\n.dfmp-modal-backdrop.open {\n  display: flex;\n}\n\n.dfmp-modal {\n  position: relative;\n  width: 600px;\n  max-width: 92vw;\n  max-height: 76vh;\n  display: flex;\n  flex-direction: column;\n  border-radius: 13px;\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  border: 1px solid var(--dfmp-border-light);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  overflow: hidden;\n}\n\n.dfmp-modal-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 8px 12px;\n  min-height: 42px;\n  background: var(--dfmp-surface);\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-modal-title {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n\n/* Compact 2-item segmented switcher inside modal header (low entropy!) */\n.dfmp-seg-nav {\n  display: inline-flex;\n  align-items: center;\n  padding: 2px;\n  border-radius: 8px;\n  background: var(--dfmp-surface-subtle);\n  border: 1px solid var(--dfmp-border-light);\n  gap: 2px;\n}\n\n.dfmp-seg-btn {\n  height: 24px;\n  padding: 0 9px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 11.5px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  transition: background 0.14s, color 0.14s, box-shadow 0.14s;\n}\n\n.dfmp-seg-btn:hover { color: var(--dfmp-ink); }\n.dfmp-seg-btn.active {\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.10);\n}\n\n.dfmp-seg-cnt {\n  font-family: var(--dfmp-mono);\n  font-size: 10px;\n  opacity: 0.65;\n}\n.dfmp-seg-cnt.warn { color: #ea580c; opacity: 1; font-weight: 700; }\n\n.dfmp-head-actions {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  position: relative;\n}\n\n.dfmp-head-ico-btn {\n  position: relative;\n  width: 26px;\n  height: 26px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  transition: background 0.14s, color 0.14s;\n}\n.dfmp-head-ico-btn:hover,\n.dfmp-head-ico-btn.active {\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink);\n}\n.dfmp-head-ico-btn svg { width: 14px; height: 14px; }\n\n/* Secondary Menu Dropdown (mounted on root with position:fixed so never clipped by modal overflow!) */\n.dfmp-mgr-menu {\n  position: fixed;\n  z-index: 99999;\n  pointer-events: auto;\n  width: 204px;\n  padding: 4px;\n  border-radius: 10px;\n  background: var(--dfmp-surface);\n  border: 1px solid var(--dfmp-border-strong);\n  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.16), 0 3px 8px rgba(0, 0, 0, 0.08);\n  display: none;\n  flex-direction: column;\n  gap: 1px;\n  user-select: none;\n}\n#dfm-platform-root.theme-dark .dfmp-mgr-menu {\n  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.65);\n}\n.dfmp-mgr-menu.open { display: flex; }\n\n.dfmp-menu-item {\n  width: 100%;\n  height: 28px;\n  padding: 0 8px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dfmp-ink);\n  font-size: 11.5px;\n  font-family: inherit;\n  cursor: pointer;\n  text-decoration: none;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  text-align: left;\n  transition: background 0.12s;\n}\n.dfmp-menu-item:hover { background: var(--dfmp-hover); }\n.dfmp-menu-item-l { display: inline-flex; align-items: center; gap: 7px; }\n.dfmp-menu-sep { height: 1px; background: var(--dfmp-border-light); margin: 3px 4px; }\n.dfmp-menu-meta {\n  padding: 3px 8px;\n  font-size: 10px;\n  color: var(--dfmp-ink-3);\n  line-height: 1.4;\n  font-family: var(--dfmp-mono);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.dfmp-menu-meta.ok { color: var(--dfmp-ok); }\n.dfmp-menu-meta.err { color: var(--dfmp-danger); }\n\n/* Collapsible Search & Filter Strip (hidden by default so first page stays serene!) */\n.dfmp-search-drawer {\n  display: none;\n  flex-direction: column;\n  gap: 7px;\n  padding-bottom: 4px;\n}\n.dfmp-search-drawer.open { display: flex; }\n\n.dfmp-tag {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 7px;\n  border-radius: 99px;\n  font-size: 11px;\n  font-weight: 600;\n  background: var(--dfmp-tag-bg);\n  color: var(--dfmp-tag-ink);\n  border: 1px solid var(--dfmp-tag-border);\n}\n\n.dfmp-close-btn {\n  width: 26px;\n  height: 26px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 14px;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.dfmp-close-btn:hover {\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink);\n}\n\n.dfmp-tabs {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 0 16px;\n  background: var(--dfmp-surface-2);\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-tab-btn {\n  height: 36px;\n  padding: 0 12px;\n  border: none;\n  border-bottom: 2px solid transparent;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 12.5px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dfmp-tab-btn:hover { color: var(--dfmp-ink); }\n.dfmp-tab-btn.active { color: var(--dfmp-accent); border-bottom-color: var(--dfmp-accent); }\n\n.dfmp-tab-count {\n  padding: 0 6px;\n  height: 17px;\n  line-height: 17px;\n  border-radius: 99px;\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink-2);\n  font-size: 10.5px;\n  font-family: var(--dfmp-mono);\n  font-weight: 700;\n}\n\n.dfmp-tab-btn.active .dfmp-tab-count { background: var(--dfmp-tag-bg); color: var(--dfmp-tag-ink); }\n.dfmp-tab-count.warn { background: rgba(234, 88, 12, 0.16); color: #ea580c; }\n\n.dfmp-modal-body {\n  padding: 14px 16px;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.dfmp-tab-pane { display: none; flex-direction: column; gap: 12px; }\n.dfmp-tab-pane.active { display: flex; }\n\n.dfmp-section-title {\n  font-size: 12px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  margin-bottom: 6px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\n.dfmp-module-list { display: flex; flex-direction: column; gap: 8px; }\n\n.dfmp-module-item {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 10px 12px;\n  border-radius: 9px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-card);\n}\n\n.dfmp-module-name {\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: wrap;\n}\n\n.dfmp-module-ver {\n  font-family: var(--dfmp-mono);\n  font-size: 11px;\n  color: var(--dfmp-ink-2);\n  font-weight: 500;\n}\n\n.dfmp-module-desc {\n  margin-top: 3px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-pin-btn {\n  width: 26px;\n  height: 26px;\n  border-radius: 6px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-2);\n  color: var(--dfmp-ink-3);\n  cursor: pointer;\n  font-size: 12px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.dfmp-pin-btn:hover { border-color: #fbbf24; color: #d97706; }\n.dfmp-pin-btn.pinned { background: rgba(251, 191, 36, 0.16); border-color: rgba(251, 191, 36, 0.55); color: #f59e0b; }\n\n.dfmp-switch {\n  position: relative;\n  display: inline-block;\n  width: 36px;\n  height: 20px;\n  flex: 0 0 auto;\n}\n\n.dfmp-switch input { opacity: 0; width: 0; height: 0; }\n.dfmp-switch-slider {\n  position: absolute;\n  inset: 0;\n  cursor: pointer;\n  background: var(--dfmp-border-strong);\n  border-radius: 99px;\n  transition: background 0.18s;\n}\n.dfmp-switch-slider::before {\n  content: \"\";\n  position: absolute;\n  width: 14px;\n  height: 14px;\n  left: 3px;\n  top: 3px;\n  border-radius: 50%;\n  background: #ffffff;\n  transition: transform 0.18s;\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);\n}\n.dfmp-switch input:checked + .dfmp-switch-slider { background: var(--dfmp-accent-solid); }\n.dfmp-switch input:checked + .dfmp-switch-slider::before { transform: translateX(16px); }\n\n.dfmp-update-box {\n  padding: 11px 12px;\n  border-radius: 9px;\n  background: var(--dfmp-surface-2);\n  border: 1px solid var(--dfmp-border-light);\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.dfmp-input-row { display: flex; gap: 6px; }\n.dfmp-input {\n  flex: 1 1 auto;\n  height: 30px;\n  padding: 0 10px;\n  border: 1px solid var(--dfmp-border-strong);\n  border-radius: 7px;\n  background: var(--dfmp-input-bg);\n  color: var(--dfmp-ink);\n  font-size: 12px;\n  font-family: var(--dfmp-mono);\n  outline: none;\n}\n.dfmp-input:focus { border-color: var(--dfmp-accent); box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.14); }\n\n.dfmp-btn {\n  height: 30px;\n  padding: 0 11px;\n  border-radius: 7px;\n  border: 1px solid var(--dfmp-border-strong);\n  background: var(--dfmp-btn-bg);\n  color: var(--dfmp-ink);\n  font-size: 12px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n}\n.dfmp-btn:hover { background: var(--dfmp-btn-hover); border-color: var(--dfmp-ink-3); }\n.dfmp-btn.primary { background: var(--dfmp-accent-solid); border-color: var(--dfmp-accent-solid); color: #ffffff; }\n.dfmp-btn.primary:hover { background: var(--dfmp-accent-hover); }\n.dfmp-btn.installed { color: var(--dfmp-ok); border-color: rgba(16, 185, 129, 0.38); background: rgba(16, 185, 129, 0.12); cursor: default; }\n.dfmp-btn.warn { background: #ea580c; border-color: #ea580c; color: #ffffff; }\n.dfmp-btn.warn:hover { background: #c2410c; }\n.dfmp-btn.danger-outline { color: #ef4444; border-color: rgba(239, 68, 68, 0.35); background: rgba(239, 68, 68, 0.08); }\n.dfmp-btn.danger-outline:hover { background: rgba(239, 68, 68, 0.16); border-color: #f87171; }\n\n.dfmp-update-msg { font-size: 11.5px; color: var(--dfmp-ink-2); min-height: 16px; }\n.dfmp-update-msg.ok { color: #10b981; }\n.dfmp-update-msg.err { color: #ef4444; }\n\n.dfmp-mgr-update-banner {\n  display: none;\n  padding: 9px 11px;\n  border-radius: 8px;\n  background: rgba(234, 88, 12, 0.12);\n  border: 1px solid rgba(251, 146, 60, 0.45);\n  color: #ea580c;\n  font-size: 12px;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n.dfmp-mgr-update-banner.show { display: flex; }\n\n.dfmp-modal-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 9px 16px;\n  background: var(--dfmp-surface-2);\n  border-top: 1px solid var(--dfmp-border-light);\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-market-toolbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n.dfmp-cat-pills { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }\n.dfmp-cat-pill {\n  height: 24px;\n  padding: 0 9px;\n  border-radius: 99px;\n  border: 1px solid var(--dfmp-border-strong);\n  background: var(--dfmp-btn-bg);\n  color: var(--dfmp-ink-2);\n  font-size: 11.5px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n}\n.dfmp-cat-pill:hover { border-color: #93c5fd; color: var(--dfmp-accent); }\n.dfmp-cat-pill.active { background: var(--dfmp-accent-solid); border-color: var(--dfmp-accent-solid); color: #ffffff; }\n\n.dfmp-market-card {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 11px 13px;\n  border-radius: 10px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-card);\n  transition: border-color 0.15s, box-shadow 0.15s;\n}\n.dfmp-market-card:hover { border-color: #60a5fa; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.10); }\n.dfmp-mc-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }\n.dfmp-mc-title-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n.dfmp-mc-title { font-size: 13.5px; font-weight: 700; color: var(--dfmp-ink); }\n.dfmp-mc-cat { padding: 1px 6px; border-radius: 4px; background: var(--dfmp-surface-subtle); color: var(--dfmp-ink-2); font-size: 10.5px; font-weight: 600; }\n.dfmp-mc-desc { font-size: 12px; color: var(--dfmp-ink-2); line-height: 1.5; }\n.dfmp-mc-changelog { padding: 6px 9px; border-radius: 6px; background: rgba(234, 88, 12, 0.12); border: 1px solid rgba(251, 146, 60, 0.42); color: #ea580c; font-size: 11.5px; }\n.dfmp-mc-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex-wrap: wrap;\n  padding-top: 6px;\n  border-top: 1px dashed var(--dfmp-border-light);\n  font-size: 11px;\n  color: var(--dfmp-ink-2);\n}\n.dfmp-mc-tags { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; }\n.dfmp-mc-tag { padding: 1px 6px; border-radius: 4px; background: var(--dfmp-surface-subtle); border: 1px solid var(--dfmp-border-light); color: var(--dfmp-ink-2); font-size: 10.5px; }\n.dfmp-mc-actions { display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto; }\n.dfmp-wiki-link { color: var(--dfmp-accent); text-decoration: none; font-size: 11.5px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }\n.dfmp-wiki-link:hover { text-decoration: underline; }\n.dfmp-empty-state {\n  padding: 28px 16px;\n  text-align: center;\n  color: var(--dfmp-ink-2);\n  font-size: 12.5px;\n  background: var(--dfmp-surface-2);\n  border: 1px dashed var(--dfmp-border-strong);\n  border-radius: 10px;\n}\n\n/* ===== 3D Trophy Showcase Wall Marketplace — Compact Minimalist Gallery (v2.2.0) ===== */\n.dfmp-trophy-wall {\n  position: relative;\n  border-radius: 10px;\n  padding: 20px 14px 18px;\n  min-height: 210px;\n  background: linear-gradient(180deg, #ffffff 0%, #f8f8f7 100%);\n  overflow: hidden;\n}\n\n#dfm-platform-root.theme-dark .dfmp-trophy-wall {\n  background: linear-gradient(180deg, #14161b 0%, #0e1014 100%);\n}\n\n.dfmp-trophy-grid {\n  position: relative;\n  z-index: 1;\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(166px, 1fr));\n  gap: 18px 12px;\n}\n\n.dfmp-trophy-slot {\n  --ped-depth: 44px;\n  --ped-thickness: 15px;\n  --ped-top: linear-gradient(180deg, #ebebea 0%, #f9f9f8 52%, #ffffff 100%);\n  --ped-front: linear-gradient(180deg, #f7f7f6 0%, #eaeae8 100%);\n  --ped-side: #dedede;\n  --ped-border: rgba(0, 0, 0, 0.09);\n  --ped-accent: #111113;\n  --ped-glow: rgba(0, 0, 0, 0.08);\n  --ped-ink: #111113;\n  position: relative;\n  height: 168px;\n  border-radius: 10px;\n  cursor: pointer;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: flex-start;\n  padding: 12px 4px 4px;\n  outline: none;\n  user-select: none;\n}\n\n.dfmp-trophy-spotlight {\n  position: absolute;\n  top: 2px;\n  left: 50%;\n  transform: translateX(-50%);\n  width: 130px;\n  height: 76px;\n  border-radius: 50%;\n  background: radial-gradient(ellipse at 50% 35%, rgba(0, 0, 0, 0.03) 0%, transparent 72%);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 0.24s ease;\n}\n\n.dfmp-trophy-slot:hover .dfmp-trophy-spotlight,\n.dfmp-trophy-slot:focus-visible .dfmp-trophy-spotlight {\n  opacity: 1;\n}\n\n.dfmp-trophy-hero {\n  position: relative;\n  z-index: 3;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  margin-top: 4px;\n  margin-bottom: -14px;\n  transform: translateY(0);\n  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.dfmp-trophy-slot:hover .dfmp-trophy-hero,\n.dfmp-trophy-slot:focus-visible .dfmp-trophy-hero {\n  transform: translateY(-6px);\n}\n\n.dfmp-trophy-emblem {\n  width: 48px;\n  height: 50px;\n  border-radius: 13px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: linear-gradient(180deg, #ffffff 0%, #f3f3f1 100%);\n  border: 1px solid rgba(0, 0, 0, 0.10);\n  color: var(--ped-accent);\n  box-shadow:\n    0 9px 18px rgba(0, 0, 0, 0.13),\n    0 2px 4px rgba(0, 0, 0, 0.08),\n    inset 0 1px 0 rgba(255, 255, 255, 0.95);\n}\n\n#dfm-platform-root.theme-dark .dfmp-trophy-emblem {\n  background: linear-gradient(180deg, #272a32 0%, #1b1e25 100%);\n  border-color: rgba(255, 255, 255, 0.12);\n  box-shadow:\n    0 12px 22px rgba(0, 0, 0, 0.65),\n    0 3px 6px rgba(0, 0, 0, 0.45),\n    inset 0 1px 0 rgba(255, 255, 255, 0.12);\n}\n\n.dfmp-trophy-emblem svg {\n  width: 21px;\n  height: 21px;\n}\n\n.dfmp-trophy-contact-shadow {\n  width: 44px;\n  height: 7px;\n  margin-top: 3px;\n  border-radius: 50%;\n  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.09) 52%, transparent 74%);\n  transition: transform 0.28s ease, opacity 0.28s ease;\n}\n\n.dfmp-trophy-slot:hover .dfmp-trophy-contact-shadow {\n  transform: scale(0.84);\n  opacity: 0.52;\n}\n\n/* Compact 1-Point Perspective White Architectural Shelf */\n.dfmp-ped-scene {\n  position: relative;\n  width: 156px;\n  height: 46px;\n  perspective: 360px;\n  display: flex;\n  align-items: flex-end;\n  justify-content: center;\n  z-index: 2;\n}\n\n.dfmp-ped-wall-shadow {\n  position: absolute;\n  left: 8px;\n  right: 8px;\n  bottom: -14px;\n  height: 22px;\n  border-radius: 50%;\n  background: radial-gradient(ellipse at 50% 25%, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.12) 48%, transparent 76%);\n  filter: blur(7px);\n  pointer-events: none;\n  transition: transform 0.28s ease, opacity 0.28s ease;\n}\n\n.dfmp-trophy-slot:hover .dfmp-ped-wall-shadow {\n  transform: translateY(4px) scaleX(1.06);\n  opacity: 0.96;\n}\n\n.dfmp-ped-box {\n  position: relative;\n  width: 156px;\n  height: var(--ped-thickness);\n  transform-style: preserve-3d;\n  transform: rotateX(-24deg) rotateY(0deg) translateZ(0px);\n  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.dfmp-trophy-slot:hover .dfmp-ped-box,\n.dfmp-trophy-slot:focus-visible .dfmp-ped-box {\n  transform: rotateX(-20deg) rotateY(0deg) translateZ(9px);\n}\n\n.dfmp-ped-face {\n  position: absolute;\n  left: 0;\n  top: 0;\n  backface-visibility: hidden;\n  border: 1px solid var(--ped-border);\n  box-sizing: border-box;\n}\n\n.dfmp-ped-top {\n  width: 156px;\n  height: var(--ped-depth);\n  top: calc(var(--ped-depth) / -2);\n  background: var(--ped-top);\n  transform: rotateX(90deg);\n  border-radius: 2px;\n  overflow: hidden;\n  box-shadow: inset 0 5px 10px rgba(0, 0, 0, 0.05), inset 0 -1px 0 rgba(255, 255, 255, 0.98);\n}\n\n.dfmp-ped-front {\n  width: 156px;\n  height: var(--ped-thickness);\n  background: var(--ped-front);\n  transform: translateZ(calc(var(--ped-depth) / 2));\n  border-radius: 2px;\n  overflow: hidden;\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.95),\n    0 7px 14px rgba(0, 0, 0, 0.14),\n    0 2px 4px rgba(0, 0, 0, 0.08);\n}\n\n#dfm-platform-root.theme-dark .dfmp-ped-front {\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.16),\n    0 10px 18px rgba(0, 0, 0, 0.65),\n    0 3px 6px rgba(0, 0, 0, 0.48);\n}\n\n.dfmp-ped-left {\n  width: var(--ped-depth);\n  height: var(--ped-thickness);\n  left: calc(var(--ped-depth) / -2);\n  background: var(--ped-side);\n  transform: rotateY(-90deg);\n  filter: brightness(0.95);\n}\n\n.dfmp-ped-right {\n  width: var(--ped-depth);\n  height: var(--ped-thickness);\n  left: calc(156px - var(--ped-depth) / 2);\n  background: var(--ped-side);\n  transform: rotateY(90deg);\n  filter: brightness(0.86);\n}\n\n.dfmp-ped-bottom {\n  width: 156px;\n  height: var(--ped-depth);\n  top: calc(var(--ped-thickness) - var(--ped-depth) / 2);\n  background: var(--ped-side);\n  transform: rotateX(-90deg);\n  filter: brightness(0.68);\n}\n\n/* First-screen minimalist caption: ONLY Plugin Name + quiet status dot (zero noise!) */\n.dfmp-ped-caption {\n  position: relative;\n  z-index: 3;\n  margin-top: 15px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  text-align: center;\n}\n\n/* Backwards-compatible vertical fallback if an older v2.1.0 loader hot-injects CSS before F5 */\n.dfmp-ped-caption:has(.dfmp-ped-serial),\n.dfmp-ped-caption:has(.dfmp-ped-ver) {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.dfmp-ped-serial {\n  font-family: var(--dfmp-mono);\n  font-size: 9.5px;\n  letter-spacing: 0.08em;\n  color: var(--dfmp-ink-3);\n  text-transform: uppercase;\n}\n.dfmp-ped-ver {\n  font-family: var(--dfmp-mono);\n  font-size: 10px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-ped-dot {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  flex: 0 0 auto;\n  background: var(--dfmp-ok);\n}\n.dfmp-ped-dot.upd { background: #ea580c; }\n\n.dfmp-ped-name {\n  font-size: 12.5px;\n  font-weight: 600;\n  line-height: 1.25;\n  color: var(--dfmp-ink);\n  max-width: 154px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n/* Subtle Monochrome Surface Micro-Patterns on Top Plane */\n.dfmp-ped-box.pat-grid .dfmp-ped-top::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background-image:\n    linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px),\n    linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px);\n  background-size: 14px 14px;\n}\n\n.dfmp-ped-box.pat-stripes .dfmp-ped-top::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background: repeating-linear-gradient(\n    -45deg,\n    rgba(0, 0, 0, 0.04),\n    rgba(0, 0, 0, 0.04) 4px,\n    transparent 4px,\n    transparent 11px\n  );\n}\n\n.dfmp-ped-box.pat-circuit .dfmp-ped-top::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background-image:\n    radial-gradient(circle at 22% 50%, rgba(0, 0, 0, 0.14) 1.5px, transparent 2px),\n    radial-gradient(circle at 78% 50%, rgba(0, 0, 0, 0.14) 1.5px, transparent 2px),\n    linear-gradient(90deg, transparent 22%, rgba(0, 0, 0, 0.08) 22%, rgba(0, 0, 0, 0.08) 78%, transparent 78%);\n  background-size: 100% 100%, 100% 100%, 100% 1px;\n  background-repeat: no-repeat;\n  background-position: center;\n}\n\n.dfmp-ped-box.pat-bevel .dfmp-ped-top::after {\n  content: \"\";\n  position: absolute;\n  inset: 4px;\n  border: 1px solid rgba(0, 0, 0, 0.06);\n  pointer-events: none;\n}\n\n#dfm-platform-root.theme-dark .dfmp-ped-box.pat-grid .dfmp-ped-top::after {\n  background-image:\n    linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px),\n    linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);\n}\n#dfm-platform-root.theme-dark .dfmp-ped-box.pat-stripes .dfmp-ped-top::after {\n  background: repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.06) 4px, transparent 4px, transparent 11px);\n}\n#dfm-platform-root.theme-dark .dfmp-ped-box.pat-circuit .dfmp-ped-top::after {\n  background-image:\n    radial-gradient(circle at 22% 50%, rgba(255, 255, 255, 0.22) 1.5px, transparent 2px),\n    radial-gradient(circle at 78% 50%, rgba(255, 255, 255, 0.22) 1.5px, transparent 2px),\n    linear-gradient(90deg, transparent 22%, rgba(255, 255, 255, 0.14) 22%, rgba(255, 255, 255, 0.14) 78%, transparent 78%);\n}\n#dfm-platform-root.theme-dark .dfmp-ped-box.pat-bevel .dfmp-ped-top::after {\n  border-color: rgba(255, 255, 255, 0.10);\n}\n\n/* Monochrome Editorial Override inside Marketplace Modal (removes Bootstrap blue clash!) */\n.dfmp-market-modal .dfmp-tab-btn.active {\n  color: var(--dfmp-ink);\n  border-bottom-color: var(--dfmp-ink);\n}\n.dfmp-market-modal .dfmp-tab-btn.active .dfmp-tab-count {\n  background: var(--dfmp-ink);\n  color: var(--dfmp-surface);\n}\n.dfmp-market-modal .dfmp-cat-pill.active {\n  background: var(--dfmp-ink);\n  border-color: var(--dfmp-ink);\n  color: var(--dfmp-surface);\n}\n.dfmp-market-modal .dfmp-btn.primary {\n  background: var(--dfmp-ink);\n  border-color: var(--dfmp-ink);\n  color: var(--dfmp-surface);\n}\n.dfmp-market-modal .dfmp-btn.primary:hover {\n  opacity: 0.88;\n}\n.dfmp-market-modal .dfmp-tag {\n  background: var(--dfmp-surface-subtle);\n  color: var(--dfmp-ink-2);\n  border-color: var(--dfmp-border-light);\n}\n.dfmp-market-modal .dfmp-wiki-link {\n  color: var(--dfmp-ink);\n}\n\n/* ===== Floating Hover Detail Panel (Crisp White + Black Shadow) ===== */\n.dfmp-hover-panel {\n  position: fixed;\n  z-index: 99999;\n  width: 300px;\n  max-width: calc(100vw - 24px);\n  padding: 13px 14px;\n  border-radius: 12px;\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  border: 1px solid rgba(0, 0, 0, 0.12);\n  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.18), 0 4px 12px rgba(0, 0, 0, 0.10);\n  pointer-events: none;\n  opacity: 0;\n  transform: translateY(6px) scale(0.98);\n  transition: opacity 0.16s ease, transform 0.16s ease;\n  display: none;\n  flex-direction: column;\n  gap: 8px;\n}\n\n#dfm-platform-root.theme-dark .dfmp-hover-panel {\n  border-color: rgba(255, 255, 255, 0.14);\n  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.65), 0 6px 14px rgba(0, 0, 0, 0.45);\n}\n\n.dfmp-hover-panel.open {\n  display: flex;\n  opacity: 1;\n  transform: translateY(0) scale(1);\n}\n\n.dfmp-hp-head {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n\n.dfmp-hp-ico {\n  width: 32px;\n  height: 32px;\n  border-radius: 8px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  background: var(--dfmp-surface-2);\n  border: 1px solid var(--dfmp-border-light);\n  color: var(--dfmp-ink);\n  flex: 0 0 auto;\n}\n.dfmp-hp-ico svg { width: 17px; height: 17px; }\n\n.dfmp-hp-title { font-size: 13px; font-weight: 700; color: var(--dfmp-ink); line-height: 1.25; }\n.dfmp-hp-meta { font-size: 11px; color: var(--dfmp-ink-2); display: flex; align-items: center; gap: 6px; margin-top: 2px; }\n.dfmp-hp-desc { font-size: 12px; color: var(--dfmp-ink-2); line-height: 1.5; }\n.dfmp-hp-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }\n.dfmp-hp-list li {\n  display: flex;\n  align-items: flex-start;\n  gap: 5px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink);\n  line-height: 1.4;\n}\n.dfmp-hp-list li svg { width: 12px; height: 12px; color: var(--dfmp-ink); opacity: 0.72; margin-top: 2px; flex: 0 0 auto; }\n.dfmp-hp-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding-top: 7px;\n  border-top: 1px dashed var(--dfmp-border-light);\n  font-size: 11px;\n  color: var(--dfmp-ink);\n  font-weight: 600;\n}\n\n/* ===== Dedicated Plugin Detail Page (opened on clicking a Trophy) ===== */\n.dfmp-detail-view {\n  display: none;\n  flex-direction: column;\n  gap: 14px;\n}\n.dfmp-detail-view.open { display: flex; }\n\n.dfmp-detail-topbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n}\n\n.dfmp-detail-hero {\n  display: grid;\n  grid-template-columns: 196px 1fr;\n  gap: 14px;\n  padding: 14px;\n  border-radius: 10px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface);\n  align-items: center;\n}\n\n@media (max-width: 600px) {\n  .dfmp-detail-hero { grid-template-columns: 1fr; }\n}\n\n.dfmp-detail-stage {\n  border-radius: 9px;\n  border: 1px solid rgba(0, 0, 0, 0.06);\n  background: linear-gradient(180deg, #ffffff 0%, #f6f6f5 100%);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 176px;\n  overflow: hidden;\n}\n\n#dfm-platform-root.theme-dark .dfmp-detail-stage {\n  border-color: rgba(255, 255, 255, 0.10);\n  background: linear-gradient(180deg, #151921 0%, #0d1016 100%);\n  box-shadow: inset 0 8px 22px rgba(0, 0, 0, 0.55);\n}\n\n.dfmp-detail-info {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  min-width: 0;\n}\n\n.dfmp-detail-title-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.dfmp-detail-title { font-size: 17px; font-weight: 800; color: var(--dfmp-ink); }\n.dfmp-detail-desc { font-size: 12.5px; color: var(--dfmp-ink-2); line-height: 1.6; }\n.dfmp-detail-meta-row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  flex-wrap: wrap;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-detail-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  margin-top: 4px;\n}\n\n.dfmp-detail-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 12px;\n}\n\n@media (max-width: 680px) {\n  .dfmp-detail-grid { grid-template-columns: 1fr; }\n}\n\n.dfmp-detail-card {\n  padding: 12px 14px;\n  border-radius: 10px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-card);\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n\n.dfmp-detail-card-title {\n  font-size: 12.5px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dfmp-detail-bullets {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  font-size: 12px;\n  color: var(--dfmp-ink-2);\n  line-height: 1.5;\n}\n\n.dfmp-detail-bullets li {\n  display: flex;\n  align-items: flex-start;\n  gap: 6px;\n}\n\n.dfmp-detail-bullets li svg {\n  width: 13px;\n  height: 13px;\n  color: var(--dfmp-accent);\n  margin-top: 3px;\n  flex: 0 0 auto;\n}\n\n.dfmp-spec-kv {\n  display: grid;\n  grid-template-columns: auto 1fr;\n  gap: 4px 12px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n}\n.dfmp-spec-kv b { color: var(--dfmp-ink); font-weight: 600; font-family: var(--dfmp-mono); }\n\n/* React-safe BOM LCSC code indicator (for bom-lcsc plugin, zero DOM child mutation!) */\n.dfmp-lcsc-cell {\n  cursor: pointer !important;\n  color: var(--dfmp-accent) !important;\n  font-weight: 600 !important;\n  position: relative;\n  transition: background 0.14s ease, color 0.14s ease;\n}\n.dfmp-lcsc-cell:hover {\n  background: var(--dfmp-accent-soft) !important;\n  text-decoration: underline;\n}\n.dfmp-lcsc-cell.dfmp-lcsc-copied {\n  background: rgba(16, 185, 129, 0.16) !important;\n  color: #059669 !important;\n}\n\n/* ===== Low-Profile Measure HUD & Records Card (100% synced with Light/Dark Glass Theme!) ===== */\n.dfmp-measure-svg {\n  position: fixed;\n  z-index: 99991;\n  pointer-events: none;\n  display: none;\n  overflow: hidden;\n  transform: translateZ(0);\n}\n.dfmp-measure-svg.open { display: block; }\n\n.dfmp-measure-hud {\n  position: fixed;\n  bottom: 14px;\n  left: 50%;\n  transform: translateX(-50%);\n  z-index: 99994;\n  pointer-events: auto;\n  display: none;\n  flex-wrap: nowrap;\n  align-items: center;\n  gap: 5px;\n  max-width: calc(100vw - 24px);\n  overflow-x: auto;\n  padding: 4px 8px;\n  border-radius: 9px;\n  background: var(--dfmp-glass-strong);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(12px) saturate(140%);\n  -webkit-backdrop-filter: blur(12px) saturate(140%);\n  color: var(--dfmp-ink);\n  font-size: 11px;\n  white-space: nowrap;\n  user-select: none;\n}\n.dfmp-measure-hud.open { display: flex; }\n\n.dfmp-m-title { font-weight: 700; color: #ea580c; display: inline-flex; align-items: center; gap: 5px; }\n#dfm-platform-root.theme-dark .dfmp-m-title { color: #fb923c; }\n.dfmp-m-swatch { width: 7px; height: 7px; border-radius: 50%; display: inline-block; border: 1.2px solid var(--dfmp-surface); box-shadow: 0 0 0 1px var(--dfmp-glass-border); }\n.dfmp-m-readout { font-family: var(--dfmp-mono); font-size: 11px; color: var(--dfmp-ink-2); white-space: nowrap; }\n.dfmp-m-val { color: var(--dfmp-ink); font-weight: 700; }\n\n.dfmp-m-snap { display: none; padding: 1px 5px; border-radius: 4px; font-size: 10px; font-weight: 700; }\n.dfmp-m-snap.show { display: inline-block; }\n.dfmp-m-snap.snap-h { background: rgba(16, 185, 129, 0.16); color: #059669; border: 1px solid rgba(16, 185, 129, 0.45); }\n.dfmp-m-snap.snap-v { background: rgba(14, 165, 233, 0.16); color: #0284c7; border: 1px solid rgba(14, 165, 233, 0.45); }\n.dfmp-m-snap.snap-d { background: rgba(168, 85, 247, 0.16); color: #7e22ce; border: 1px solid rgba(168, 85, 247, 0.45); }\n#dfm-platform-root.theme-dark .dfmp-m-snap.snap-h { color: #6ee7b7; }\n#dfm-platform-root.theme-dark .dfmp-m-snap.snap-v { color: #7dd3fc; }\n#dfm-platform-root.theme-dark .dfmp-m-snap.snap-d { color: #d8b4fe; }\n\n#dfmp-mgr-engine-state { display: inline-flex; align-items: center; gap: 5px; }\n.dfmp-m-btn {\n  height: 21px;\n  padding: 0 6px;\n  border-radius: 5px;\n  border: 1px solid var(--dfmp-border-strong);\n  background: var(--dfmp-btn-bg);\n  color: var(--dfmp-ink);\n  font-size: 10.5px;\n  font-family: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 3px;\n}\n.dfmp-m-btn:hover { border-color: #60a5fa; color: var(--dfmp-accent); background: var(--dfmp-accent-soft); }\n.dfmp-m-btn.active { background: #10b981; border-color: #10b981; color: #ffffff; font-weight: 600; }\n.dfmp-m-btn.ruler-on { background: #2563eb; border-color: #3b82f6; color: #ffffff; font-weight: 600; }\n.dfmp-m-btn.danger:hover { background: rgba(239, 68, 68, 0.16); border-color: #f87171; color: #dc2626; }\n\n/* Compact measurement records card */\n.dfmp-measure-list-card {\n  position: fixed;\n  bottom: 52px;\n  left: 12px;\n  width: 248px;\n  max-height: 40vh;\n  z-index: 99993;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  border-radius: 10px;\n  background: var(--dfmp-glass-strong);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow);\n  backdrop-filter: blur(12px) saturate(140%);\n  -webkit-backdrop-filter: blur(12px) saturate(140%);\n  color: var(--dfmp-ink);\n  overflow: hidden;\n  user-select: none;\n  opacity: 0.80;\n  transition: opacity 0.18s ease, background 0.2s ease;\n}\n.dfmp-measure-list-card:hover { opacity: 1; }\n.dfmp-measure-list-card.open { display: flex; }\n\n.dfmp-ml-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 6px 9px;\n  background: var(--dfmp-surface-subtle);\n  border-bottom: 1px solid var(--dfmp-border-light);\n  font-size: 11px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n.dfmp-ml-head-actions { display: inline-flex; align-items: center; gap: 4px; }\n.dfmp-ml-body { overflow-y: auto; padding: 5px; display: flex; flex-direction: column; gap: 4px; }\n.dfmp-ml-body.collapsed { display: none; }\n.dfmp-ml-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  padding: 5px 7px;\n  border-radius: 6px;\n  background: var(--dfmp-surface-subtle);\n  border: 1px solid var(--dfmp-border-light);\n  transition: background 0.14s, border-color 0.14s;\n}\n.dfmp-ml-row:hover { background: var(--dfmp-hover); border-color: var(--dfmp-border-strong); }\n.dfmp-ml-left { display: flex; align-items: center; gap: 6px; min-width: 0; }\n.dfmp-ml-idx {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 22px;\n  height: 19px;\n  padding: 0 4px;\n  border-radius: 4px;\n  font-family: var(--dfmp-mono);\n  font-size: 10.5px;\n  font-weight: 700;\n  color: #ffffff;\n  flex: 0 0 auto;\n}\n.dfmp-ml-info { display: flex; flex-direction: column; min-width: 0; }\n.dfmp-ml-dist { font-family: var(--dfmp-mono); font-size: 12px; font-weight: 700; color: var(--dfmp-ink); white-space: nowrap; }\n.dfmp-ml-sub { font-family: var(--dfmp-mono); font-size: 10px; color: var(--dfmp-ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.dfmp-ml-ops { display: inline-flex; align-items: center; gap: 3px; flex: 0 0 auto; }\n.dfmp-ml-icon-btn {\n  width: 21px;\n  height: 21px;\n  border-radius: 4px;\n  border: 1px solid transparent;\n  background: var(--dfmp-surface-subtle);\n  color: var(--dfmp-ink-2);\n  font-size: 10.5px;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n.dfmp-ml-icon-btn:hover { background: var(--dfmp-accent-soft); color: var(--dfmp-accent); }\n.dfmp-ml-icon-btn.del:hover { background: rgba(239, 68, 68, 0.16); color: #ef4444; }\n";

  // Passive offline fallback catalog & code bank (only used if user clicks "+ 安装" while offline; NEVER force-installed!)
  pageWin.__DFM_OFFLINE_REGISTRY__ = {"registryVersion": "2.0.0", "updatedAt": "2026-12-24", "name": "SMT DFM ERP 奖杯展示墙插件市场", "wikiUrl": "https://github.com/qpyfy/DFM/wiki", "repoUrl": "https://github.com/qpyfy/DFM", "sdkVersion": "1.0.0", "plugins": [{"id": "measure", "name": "2D 多次测量标尺", "shortName": "测距", "version": "1.1.0", "category": "测量工具", "tags": ["2D", "多次测量", "多色区分", "正交吸附", "mm/mil"], "shortcut": "R", "author": "SMT DFM Team", "updatedAt": "2026-12-24", "minCoreVersion": "2.0.0", "defaultInstalled": true, "description": "在 ERP 2D/Gerber 视图叠加高精度多次测量，支持同时保留多条不同颜色测距线、自动水平/垂直正交吸附、mm/mil 实时切换、画布原生标尺、单条删改与一键复制全部。", "highlights": ["支持同时保留多条不同高对比色彩的 2D 测量线，不再覆盖上一次测量", "自动水平/垂直正交吸附（Shift 锁 0°/45°/90°，Alt 临时自由角度）", "切至 3D 自动暂停清理并关闭 WebGL 标尺，切回 2D 按 PCB 毫米坐标无损恢复"], "usage": ["点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D）", "左键依次点击起点与终点留存标注，继续点击直接测下一条", "按 Esc 结束取点但保留彩色标注，悬停列表可高亮并单条复制或删除"], "changelog": "v1.1.0：接入统一 DFMPluginSDK v1 与自定义钴蓝网格 3D 奖杯底座，延续 2D/3D 无损切换体验。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z\"></path><path d=\"m14.5 12.5 2-2\"></path><path d=\"m11.5 9.5 2-2\"></path><path d=\"m8.5 6.5 2-2\"></path><path d=\"m17.5 15.5 2-2\"></path></svg>", "pedestal": {"preset": "gallery-white", "depth": 52, "thickness": 38, "plaqueText": "CAD RULER", "pattern": "grid"}, "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/measure/index.js", "mirrorUrls": ["https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/measure/index.js", "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/measure/index.js"], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-measure"}, {"id": "hide-tht", "name": "仅隐藏插件", "shortName": "藏插件", "version": "1.0.0", "category": "视图过滤", "tags": ["仅隐藏插件", "THT", "SMT专注", "快捷键 H"], "shortcut": "H", "author": "SMT DFM Team", "updatedAt": "2026-12-24", "minCoreVersion": "2.0.0", "defaultInstalled": false, "description": "一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。", "highlights": ["精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示", "支持快捷键 H 一键切换，悬浮条角标实时展示当前隐藏插件数量", "停用或卸载插件时自动恢复全部被隐藏的插件器件"], "usage": ["点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件", "再次点击或按 H，立即恢复全部插件显示"], "changelog": "v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 3D/2D 视图一键仅隐藏 THT 插件。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"4\" width=\"12\" height=\"9\" rx=\"2\"></rect><line x1=\"9\" y1=\"13\" x2=\"9\" y2=\"20\"></line><line x1=\"15\" y1=\"13\" x2=\"15\" y2=\"20\"></line><line x1=\"3\" y1=\"3\" x2=\"21\" y2=\"21\"></line></svg>", "pedestal": {"preset": "gallery-white", "depth": 48, "thickness": 38, "plaqueText": "THT FILTER", "pattern": "stripes"}, "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/hide-tht/index.js", "mirrorUrls": ["https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/hide-tht/index.js", "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/hide-tht/index.js"], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht"}, {"id": "bom-lcsc", "name": "BOM C编号快查", "shortName": "C编号", "version": "1.0.0", "category": "BOM 效率", "tags": ["BOM", "C编号", "单击复制", "双击跳立创商城"], "shortcut": "", "author": "SMT DFM Team", "updatedAt": "2026-12-24", "minCoreVersion": "2.0.0", "defaultInstalled": false, "description": "自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。", "highlights": ["BOM 表格内任意 C 编号单击即复制，带绿色高亮反馈与顶部提示，不误跳网页", "双击 C 编号直达立创商城对应器件页（so.szlcsc.com）", "零 DOM 侵入，100% 兼容 ERP 虚拟滚动表格，不破坏原表渲染"], "usage": ["安装后自动生效，点击右侧悬浮条图标可随时开启或暂停增强", "在 BOM 表中单击任意 C 编号复制，双击即可打开立创商城器件页面"], "changelog": "v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 虚拟滚动 BOM 表单击复制与双击跳立创商城。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\"></rect><path d=\"M10.5 9.5a2.5 2.5 0 1 0 0 5\"></path><path d=\"M15 9l6-6\"></path><polyline points=\"16 3 21 3 21 8\"></polyline></svg>", "pedestal": {"preset": "gallery-white", "depth": 46, "thickness": 38, "plaqueText": "LCSC BOM", "pattern": "circuit"}, "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/bom-lcsc/index.js", "mirrorUrls": ["https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/bom-lcsc/index.js", "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/bom-lcsc/index.js"], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc"}]};
  pageWin.__DFM_OFFLINE_PLUGIN_BANK__ = {"measure": "/**\n * SMT DFM Platform Module: 2D Multi-Measurement Ruler (v1.1.0 · SDK v1)\n * - Supports unlimited simultaneous measurements on 2D / Gerber PCB view\n * - Assigns a distinct high-contrast color to each measurement automatically\n * - Smart horizontal / vertical auto-snap, Shift 0°/45°/90° lock, Alt free angle\n * - Live camera pan/zoom tracking, Top/Bottom auto X-mirror calibration, mm/mil toggle\n * - Individual hover highlight, single copy/delete, undo (Ctrl+Z), batch copy, keep-annotations mode\n */\n(function (global) {\n  \"use strict\";\n\n  const MM_TO_MIL = 1 / 0.0254;\n\n  // Hand-drawn inline SVG icons (zero Emoji policy!)\n  const M_ICONS = {\n    copy: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"></rect><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"></path></svg>`,\n    del: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"18\" y1=\"6\" x2=\"6\" y2=\"18\"></line><line x1=\"6\" y1=\"6\" x2=\"18\" y2=\"18\"></line></svg>`,\n    check: `<svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\"></polyline></svg>`\n  };\n\n  // 10 distinct high-contrast CAD colors for consecutive measurements\n  const MEASURE_PALETTE = [\n    { name: \"橙\", stroke: \"#f97316\", soft: \"rgba(249,115,22,0.22)\", guide: \"rgba(249,115,22,0.50)\", badgeBg: \"#ea580c\" },\n    { name: \"青\", stroke: \"#06b6d4\", soft: \"rgba(6,182,212,0.22)\",  guide: \"rgba(6,182,212,0.50)\",  badgeBg: \"#0891b2\" },\n    { name: \"紫\", stroke: \"#a855f7\", soft: \"rgba(168,85,247,0.22)\", guide: \"rgba(168,85,247,0.50)\", badgeBg: \"#9333ea\" },\n    { name: \"绿\", stroke: \"#10b981\", soft: \"rgba(16,185,129,0.22)\", guide: \"rgba(16,185,129,0.50)\", badgeBg: \"#059669\" },\n    { name: \"粉\", stroke: \"#ec4899\", soft: \"rgba(236,72,153,0.22)\", guide: \"rgba(236,72,153,0.50)\", badgeBg: \"#db2777\" },\n    { name: \"金\", stroke: \"#eab308\", soft: \"rgba(234,179,8,0.22)\",  guide: \"rgba(234,179,8,0.50)\",  badgeBg: \"#ca8a04\" },\n    { name: \"蓝\", stroke: \"#3b82f6\", soft: \"rgba(59,130,246,0.22)\", guide: \"rgba(59,130,246,0.50)\", badgeBg: \"#2563eb\" },\n    { name: \"红\", stroke: \"#ef4444\", soft: \"rgba(239,68,68,0.22)\",  guide: \"rgba(239,68,68,0.50)\",  badgeBg: \"#dc2626\" },\n    { name: \"柠\", stroke: \"#84cc16\", soft: \"rgba(132,204,22,0.22)\", guide: \"rgba(132,204,22,0.50)\", badgeBg: \"#65a30d\" },\n    { name: \"靛\", stroke: \"#6366f1\", soft: \"rgba(99,102,241,0.22)\", guide: \"rgba(99,102,241,0.50)\", badgeBg: \"#4f46e5\" }\n  ];\n\n  function esc(str) {\n    return String(str == null ? \"\" : str)\n      .replace(/&/g, \"&amp;\")\n      .replace(/</g, \"&lt;\")\n      .replace(/>/g, \"&gt;\")\n      .replace(/\"/g, \"&quot;\");\n  }\n\n  function formatCoordData(ptMm, originMm, unit) {\n    const mul = unit === \"mil\" ? MM_TO_MIL : 1;\n    const dec = unit === \"mil\" ? 1 : 2;\n    const fmt = (v) => (v * mul).toFixed(dec);\n    const fmtSigned = (v) => (v >= 0 ? \"+\" : \"\") + (v * mul).toFixed(dec);\n    const res = {\n      unit,\n      xStr: ptMm ? fmt(ptMm.x) : \"--\",\n      yStr: ptMm ? fmt(ptMm.y) : \"--\",\n      hasDelta: false,\n      dxStr: \"\",\n      dyStr: \"\",\n      distStr: \"\",\n      angStr: \"\"\n    };\n    if (ptMm && originMm) {\n      const dx = ptMm.x - originMm.x;\n      const dy = ptMm.y - originMm.y;\n      const dist = Math.hypot(dx, dy);\n      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;\n      res.hasDelta = true;\n      res.dxStr = fmtSigned(dx);\n      res.dyStr = fmtSigned(dy);\n      res.distStr = fmt(dist);\n      res.angStr = ang.toFixed(1) + \"°\";\n    }\n    return res;\n  }\n\n  function snapMeasurePointMm(originMm, rawMm, pxPerMm, opts) {\n    if (!originMm || !rawMm) return { x: rawMm ? rawMm.x : 0, y: rawMm ? rawMm.y : 0, snap: \"none\" };\n    const { autoSnap = true, shiftKey = false, altKey = false } = opts || {};\n    if (altKey || (!autoSnap && !shiftKey)) {\n      return { x: rawMm.x, y: rawMm.y, snap: \"none\" };\n    }\n    const dx = rawMm.x - originMm.x;\n    const dy = rawMm.y - originMm.y;\n    const dist = Math.hypot(dx, dy);\n    if (dist < 1e-4) return { x: rawMm.x, y: rawMm.y, snap: \"none\" };\n\n    // Shift held: strict 0° / 45° / 90° lock\n    if (shiftKey) {\n      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;\n      const lockedDeg = Math.round(rawDeg / 45) * 45;\n      const mod = ((lockedDeg % 180) + 180) % 180;\n      if (mod === 0) return { x: rawMm.x, y: originMm.y, snap: \"H\" };\n      if (mod === 90) return { x: originMm.x, y: rawMm.y, snap: \"V\" };\n      const rad = (lockedDeg * Math.PI) / 180;\n      const proj = dx * Math.cos(rad) + dy * Math.sin(rad);\n      return {\n        x: originMm.x + proj * Math.cos(rad),\n        y: originMm.y + proj * Math.sin(rad),\n        snap: \"D45\"\n      };\n    }\n\n    // Smart Horizontal / Vertical Auto-Snap: <= 5.5° or <= 9px perpendicular screen tolerance\n    const scale = Math.max(0.1, Number(pxPerMm) || 10);\n    const absDx = Math.abs(dx);\n    const absDy = Math.abs(dy);\n    const degH = (Math.atan2(absDy, absDx) * 180) / Math.PI;\n    const degV = (Math.atan2(absDx, absDy) * 180) / Math.PI;\n    const perpHPx = absDy * scale;\n    const perpVPx = absDx * scale;\n\n    if (absDx >= absDy && (degH <= 5.5 || perpHPx <= 9)) {\n      return { x: rawMm.x, y: originMm.y, snap: \"H\" };\n    }\n    if (absDy > absDx && (degV <= 5.5 || perpVPx <= 9)) {\n      return { x: originMm.x, y: rawMm.y, snap: \"V\" };\n    }\n    return { x: rawMm.x, y: rawMm.y, snap: \"none\" };\n  }\n\n  function pcbMmToScreenPx(xMm, yMm, bbox, rect, xInv) {\n    const spanX = bbox.maxX - bbox.minX;\n    const spanY = bbox.maxY - bbox.minY;\n    const xMil = xMm * MM_TO_MIL;\n    const yMil = yMm * MM_TO_MIL;\n    const nx = xInv ? (bbox.maxX - xMil) / spanX : (xMil - bbox.minX) / spanX;\n    const ny = (bbox.maxY - yMil) / spanY;\n    return { x: nx * rect.width, y: ny * rect.height };\n  }\n\n  const measureModuleDef = {\n    apiVersion: 1,\n    id: \"measure\",\n    name: \"2D 多次测量标尺\",\n    shortName: \"测距\",\n    version: \"1.1.0\",\n    category: \"测量工具\",\n    author: \"SMT DFM Team\",\n    shortcut: \"R\",\n    defaultEnabled: true,\n    description: \"支持连续多次 2D 测量并同时保留不同颜色标注、正交自动吸附、mm/mil 切换、画布标尺与一键复制。\",\n    highlights: [\n      \"支持同时保留多条不同高对比色彩的 2D 测量线，不再覆盖上一次测量\",\n      \"自动水平/垂直正交吸附（Shift 锁 0°/45°/90°，Alt 临时自由角度）\",\n      \"切至 3D 自动暂停清理并关闭 WebGL 标尺，切回 2D 按 PCB 毫米坐标无损恢复\"\n    ],\n    usage: [\n      \"1. 点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D）\",\n      \"2. 左键依次点击起点与终点留存标注，继续点击直接测下一条\",\n      \"3. 按 Esc 结束取点但保留彩色标注，悬停列表可高亮并单条复制/删除\"\n    ],\n    tags: [\"2D\", \"多次测量\", \"多色区分\", \"正交吸附\", \"mm/mil\"],\n    icon: `<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z\"></path><path d=\"m14.5 12.5 2-2\"></path><path d=\"m11.5 9.5 2-2\"></path><path d=\"m8.5 6.5 2-2\"></path><path d=\"m17.5 15.5 2-2\"></path></svg>`,\n    pedestal: {\n      preset: \"gallery-white\",\n      depth: 52,\n      thickness: 38,\n      plaqueText: \"CAD RULER\",\n      pattern: \"grid\"\n    },\n\n    mount(ctx) {\n      const { bridge, bus, ui, storage } = ctx;\n\n      // Persistent preferences\n      let coordUnit = storage.get(\"unit\", \"mm\") === \"mil\" ? \"mil\" : \"mm\";\n      let autoSnap = storage.get(\"autoSnap\", true) !== false;\n      let engineRulerWanted = false;   // User's 2D ruler toggle preference\n      let engineRulerApplied = false;  // Actual WebGL openRuler state (always forced false in 3D!)\n\n      // Multi-measurement state\n      let pickingActive = false;       // True when click-to-measure crosshair mode is ON\n      let annotationsVisible = true;   // Saved measurements remain visible even after exiting picking mode\n      let measurements = [];           // [{ id, seq, colorIdx, start: {x,y}, end: {x,y,snap} }]\n      let nextSeq = 1;                 // Monotonically increasing measurement number (#1, #2, ...)\n      let draftStartMm = null;         // { x, y } while waiting for 2nd click\n      let hoverHighlightId = null;     // ID of saved measurement hovered in list\n      let listCollapsed = false;\n\n      let shiftDown = false;\n      let altDown = false;\n      let cachedCamBBox = null;\n      let lastXInverted = false;\n      let isIn3DView = Boolean(bridge.is2DHint === false || (typeof bridge.isErpDomIn3D === \"function\" && bridge.isErpDomIn3D()));\n      let renderRaf = 0;\n      let bboxRaf = 0;\n      let drawSeq = 0;                 // Cancels stale async drawOverlay() results after 2D->3D switch\n      let modeSettleTimers = [];\n      let pointerDownPos = null;\n      let rightDownPos = null;\n      let boundCanvas = null;\n      let resizeObserver = null;\n\n      function isCurrently3D() {\n        return Boolean(\n          isIn3DView ||\n          bridge.is2DHint === false ||\n          (typeof bridge.isErpDomIn3D === \"function\" && bridge.isErpDomIn3D())\n        );\n      }\n\n      function clearModeSettleTimers() {\n        for (const t of modeSettleTimers) clearTimeout(t);\n        modeSettleTimers = [];\n      }\n\n      async function setEngineRulerState(wantOn) {\n        const target = Boolean(wantOn) && !isCurrently3D();\n        if (target === engineRulerApplied) return;\n        engineRulerApplied = target;\n        if (target) {\n          await bridge.rpc(\"/engine/scene/setUnit\", coordUnit, 500).catch(() => {});\n        }\n        await bridge.rpc(\"/engine/scene/setOpenRuler\", target, 500).catch(() => {});\n        await bridge.requestRender();\n      }\n\n      function getNextPalette() {\n        return MEASURE_PALETTE[(nextSeq - 1) % MEASURE_PALETTE.length];\n      }\n\n      function getPaletteByIdx(idx) {\n        return MEASURE_PALETTE[((idx % MEASURE_PALETTE.length) + MEASURE_PALETTE.length) % MEASURE_PALETTE.length];\n      }\n\n      /* ===== DOM Creation ===== */\n      const svgEl = document.createElementNS(\"http://www.w3.org/2000/svg\", \"svg\");\n      svgEl.setAttribute(\"class\", \"dfmp-measure-svg\");\n      ui.root.appendChild(svgEl);\n\n      const hudEl = document.createElement(\"div\");\n      hudEl.className = \"dfmp-measure-hud\";\n      hudEl.innerHTML = `\n        <span class=\"dfmp-m-title\">\n          <span class=\"dfmp-m-swatch\" id=\"dfmp-m-next-swatch\"></span>\n          <span>多次测距</span>\n        </span>\n        <span class=\"dfmp-m-readout\" id=\"dfmp-m-readout\">点击板面定起点</span>\n        <span class=\"dfmp-m-snap\" id=\"dfmp-m-snap\"></span>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-unit\" title=\"切换单位 (mm / mil)\">mm</button>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-snap-btn\" title=\"水平/垂直自动吸附（按住 Shift 锁 0°/45°/90°，按住 Alt 自由角度）\">正交吸附</button>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-ruler\" title=\"开启/关闭 2D 画布四周原生刻度标尺\">画布标尺</button>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-undo\" title=\"撤销当前起点或删除上一条测量 (Ctrl+Z)\">撤销</button>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-copy\" title=\"复制全部测量结果到剪贴板\">复制全部</button>\n        <button class=\"dfmp-m-btn danger\" id=\"dfmp-m-clear\" title=\"清空全部测量标注\">清空</button>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-exit\" title=\"停止取点但保留画布标注 (Esc)\">结束取点</button>\n      `;\n      ui.root.appendChild(hudEl);\n\n      const listCardEl = document.createElement(\"div\");\n      listCardEl.className = \"dfmp-measure-list-card\";\n      listCardEl.innerHTML = `\n        <div class=\"dfmp-ml-head\">\n          <span id=\"dfmp-ml-title\">已保留测量 (0)</span>\n          <div class=\"dfmp-ml-head-actions\">\n            <button class=\"dfmp-m-btn\" id=\"dfmp-ml-toggle-vis\" style=\"height:21px;padding:0 6px;font-size:11px;\" title=\"显示或隐藏画布上的测量线\">隐藏</button>\n            <button class=\"dfmp-m-btn\" id=\"dfmp-ml-collapse\" style=\"height:21px;padding:0 6px;font-size:11px;\" title=\"折叠/展开记录列表\">收起</button>\n            <button class=\"dfmp-m-btn danger\" id=\"dfmp-ml-clear-all\" style=\"height:21px;padding:0 6px;font-size:11px;\" title=\"清空全部测量记录\">清空</button>\n          </div>\n        </div>\n        <div class=\"dfmp-ml-body\" id=\"dfmp-ml-body\"></div>\n      `;\n      ui.root.appendChild(listCardEl);\n\n      const swatchEl = hudEl.querySelector(\"#dfmp-m-next-swatch\");\n      const readoutEl = hudEl.querySelector(\"#dfmp-m-readout\");\n      const snapBadgeEl = hudEl.querySelector(\"#dfmp-m-snap\");\n      const btnUnit = hudEl.querySelector(\"#dfmp-m-unit\");\n      const btnSnap = hudEl.querySelector(\"#dfmp-m-snap-btn\");\n      const btnRuler = hudEl.querySelector(\"#dfmp-m-ruler\");\n      const btnUndo = hudEl.querySelector(\"#dfmp-m-undo\");\n      const btnCopy = hudEl.querySelector(\"#dfmp-m-copy\");\n      const btnClear = hudEl.querySelector(\"#dfmp-m-clear\");\n      const btnExit = hudEl.querySelector(\"#dfmp-m-exit\");\n\n      const mlTitleEl = listCardEl.querySelector(\"#dfmp-ml-title\");\n      const mlBodyEl = listCardEl.querySelector(\"#dfmp-ml-body\");\n      const btnMlVis = listCardEl.querySelector(\"#dfmp-ml-toggle-vis\");\n      const btnMlCollapse = listCardEl.querySelector(\"#dfmp-ml-collapse\");\n      const btnMlClearAll = listCardEl.querySelector(\"#dfmp-ml-clear-all\");\n\n      /* ===== Canvas Alignment & Coordinate Helpers ===== */\n      function syncSvgRect() {\n        const canvas = bridge.getCanvas();\n        if (!canvas) return null;\n        const rect = canvas.getBoundingClientRect();\n        if (rect.width <= 0 || rect.height <= 0) return null;\n        svgEl.style.left = rect.left + \"px\";\n        svgEl.style.top = rect.top + \"px\";\n        svgEl.style.width = rect.width + \"px\";\n        svgEl.style.height = rect.height + \"px\";\n        svgEl.setAttribute(\"viewBox\", `0 0 ${rect.width} ${rect.height}`);\n        return rect;\n      }\n\n      function getPxPerMm(rect) {\n        if (!cachedCamBBox || !rect || rect.width <= 0) return 10;\n        const spanMm = Math.abs(cachedCamBBox.maxX - cachedCamBBox.minX) * 0.0254;\n        return spanMm > 0.01 ? rect.width / spanMm : 10;\n      }\n\n      function shouldRenderOverlay() {\n        if (isCurrently3D()) return false;\n        if (pickingActive) return true;\n        return annotationsVisible && measurements.length > 0;\n      }\n\n      function updateDockBadge() {\n        ui.setButtonActive(pickingActive);\n        ui.setButtonBadge(measurements.length > 0 ? measurements.length : 0);\n      }\n\n      function syncListCard() {\n        const count = measurements.length;\n        // Hide 2D measurement list card while in 3D view (records stay safely preserved & auto-restore in 2D!)\n        listCardEl.classList.toggle(\"open\", count > 0 && !isCurrently3D());\n        mlTitleEl.textContent = `已保留测量 (${count})`;\n        btnMlVis.textContent = annotationsVisible ? \"隐藏\" : \"显示\";\n        btnMlVis.classList.toggle(\"active\", !annotationsVisible);\n        btnMlCollapse.textContent = listCollapsed ? \"展开\" : \"收起\";\n        mlBodyEl.classList.toggle(\"collapsed\", listCollapsed);\n\n        if (count === 0) {\n          mlBodyEl.innerHTML = \"\";\n          return;\n        }\n\n        const frag = document.createDocumentFragment();\n        for (const m of measurements) {\n          const pal = getPaletteByIdx(m.colorIdx);\n          const d = formatCoordData(m.end, m.start, coordUnit);\n          const snapTxt = m.end.snap === \"H\" ? \"水平\" : (m.end.snap === \"V\" ? \"垂直\" : (m.end.snap === \"D45\" ? \"45°\" : d.angStr));\n          const row = document.createElement(\"div\");\n          row.className = \"dfmp-ml-row\";\n          row.dataset.mid = String(m.id);\n          row.innerHTML = `\n            <div class=\"dfmp-ml-left\">\n              <span class=\"dfmp-ml-idx\" style=\"background:${pal.badgeBg};\">#${m.seq}</span>\n              <div class=\"dfmp-ml-info\">\n                <div class=\"dfmp-ml-dist\">${esc(d.distStr)} ${esc(d.unit)} <span style=\"font-size:10.5px;color:var(--dfmp-ink-2);font-weight:500;\">${esc(snapTxt)}</span></div>\n                <div class=\"dfmp-ml-sub\">ΔX ${esc(d.dxStr)} · ΔY ${esc(d.dyStr)}</div>\n              </div>\n            </div>\n            <div class=\"dfmp-ml-ops\">\n              <button class=\"dfmp-ml-icon-btn copy\" title=\"复制此条测量\">${M_ICONS.copy}</button>\n              <button class=\"dfmp-ml-icon-btn del\" title=\"删除此条测量\">${M_ICONS.del}</button>\n            </div>\n          `;\n          row.addEventListener(\"mouseenter\", () => {\n            hoverHighlightId = m.id;\n            scheduleDraw(false);\n          });\n          row.addEventListener(\"mouseleave\", () => {\n            if (hoverHighlightId === m.id) {\n              hoverHighlightId = null;\n              scheduleDraw(false);\n            }\n          });\n          row.querySelector(\".copy\").addEventListener(\"click\", (e) => {\n            e.stopPropagation();\n            copyMeasurements([m]);\n          });\n          row.querySelector(\".del\").addEventListener(\"click\", (e) => {\n            e.stopPropagation();\n            removeMeasurement(m.id);\n          });\n          frag.appendChild(row);\n        }\n        mlBodyEl.innerHTML = \"\";\n        mlBodyEl.appendChild(frag);\n      }\n\n      function renderHud(rect) {\n        if (!pickingActive) {\n          hudEl.classList.remove(\"open\");\n          return;\n        }\n        hudEl.classList.add(\"open\");\n        const nextPal = getNextPalette();\n        swatchEl.style.background = nextPal.stroke;\n        btnUnit.textContent = coordUnit;\n        btnSnap.classList.toggle(\"active\", autoSnap);\n        btnSnap.innerHTML = autoSnap ? `<span>正交吸附</span>${M_ICONS.check}` : `<span>正交吸附</span>`;\n        btnRuler.classList.toggle(\"ruler-on\", engineRulerWanted && engineRulerApplied);\n        btnUndo.disabled = !draftStartMm && measurements.length === 0;\n        btnClear.disabled = !draftStartMm && measurements.length === 0;\n\n        if (isIn3DView) {\n          snapBadgeEl.className = \"dfmp-m-snap\";\n          snapBadgeEl.textContent = \"\";\n          readoutEl.innerHTML = `<span style=\"color:var(--dfmp-warn);font-weight:600;\">当前为 3D 视图</span> · 请切回 2D / Gerber 视图测量`;\n          return;\n        }\n\n        const cursor = bridge.lastCursorMm;\n        const activeEnd = draftStartMm && cursor\n          ? snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {\n              autoSnap,\n              shiftKey: shiftDown,\n              altKey: altDown\n            })\n          : null;\n\n        const snapKind = activeEnd ? (activeEnd.snap || \"none\") : \"none\";\n        if (snapKind === \"H\") {\n          snapBadgeEl.className = \"dfmp-m-snap show snap-h\";\n          snapBadgeEl.textContent = \"水平 0°\";\n        } else if (snapKind === \"V\") {\n          snapBadgeEl.className = \"dfmp-m-snap show snap-v\";\n          snapBadgeEl.textContent = \"垂直 90°\";\n        } else if (snapKind === \"D45\") {\n          snapBadgeEl.className = \"dfmp-m-snap show snap-d\";\n          snapBadgeEl.textContent = \"45° 锁角\";\n        } else {\n          snapBadgeEl.className = \"dfmp-m-snap\";\n          snapBadgeEl.textContent = \"\";\n        }\n\n        if (draftStartMm && activeEnd) {\n          const d = formatCoordData(activeEnd, draftStartMm, coordUnit);\n          readoutEl.innerHTML =\n            `<span style=\"color:${nextPal.stroke};font-weight:700;\">#${nextSeq} 测量中</span> ` +\n            `直线 <span class=\"dfmp-m-val\">${esc(d.distStr)} ${esc(d.unit)}</span> · ` +\n            `ΔX <span class=\"dfmp-m-val\">${esc(d.dxStr)}</span> / ΔY <span class=\"dfmp-m-val\">${esc(d.dyStr)}</span> · ` +\n            `${esc(d.angStr)}`;\n        } else if (cursor) {\n          const d = formatCoordData(cursor, null, coordUnit);\n          const cntNote = measurements.length > 0 ? `已留 ${measurements.length} 条 · ` : \"\";\n          readoutEl.innerHTML =\n            `<span style=\"color:var(--dfmp-accent);font-weight:600;\">${cntNote}点击定 #${nextSeq} 起点</span> · ` +\n            `X <span class=\"dfmp-m-val\">${esc(d.xStr)}</span> Y <span class=\"dfmp-m-val\">${esc(d.yStr)}</span> ${esc(d.unit)}`;\n        } else {\n          readoutEl.textContent = `移动鼠标到 2D 板面，点击定 #${nextSeq} 起点`;\n        }\n      }\n\n      /* ===== SVG Drawing (Multi-Color Segments + Live Draft) ===== */\n      function buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, opts) {\n        const { isDraft = false, isHighlighted = false } = opts || {};\n        const pal = getPaletteByIdx(seg.colorIdx);\n        const p0 = pcbMmToScreenPx(seg.start.x, seg.start.y, bbox, rect, xInv);\n        const p1 = pcbMmToScreenPx(seg.end.x, seg.end.y, bbox, rect, xInv);\n        const snap = seg.end.snap || \"none\";\n        const d = formatCoordData(seg.end, seg.start, coordUnit);\n        const lineW = isHighlighted ? 3.4 : (isDraft ? 2.4 : 2.2);\n        const haloW = isHighlighted ? 6.2 : 4.4;\n\n        // Full-axis snap guide ONLY for active draft line (keeps saved canvas clean!)\n        if (isDraft) {\n          if (snap === \"H\") {\n            parts.push(`<line x1=\"0\" y1=\"${p0.y.toFixed(1)}\" x2=\"${W}\" y2=\"${p0.y.toFixed(1)}\" stroke=\"${pal.guide}\" stroke-width=\"1.2\" stroke-dasharray=\"6 4\"/>`);\n          } else if (snap === \"V\") {\n            parts.push(`<line x1=\"${p0.x.toFixed(1)}\" y1=\"0\" x2=\"${p0.x.toFixed(1)}\" y2=\"${H}\" stroke=\"${pal.guide}\" stroke-width=\"1.2\" stroke-dasharray=\"6 4\"/>`);\n          }\n        }\n\n        // Diagonal orthogonal ΔX / ΔY right-triangle projection guides\n        const dxPx = Math.abs(p1.x - p0.x);\n        const dyPx = Math.abs(p1.y - p0.y);\n        if (snap === \"none\" || snap === \"D45\") {\n          if (dxPx > 16 && dyPx > 16) {\n            const cornerX = p1.x;\n            const cornerY = p0.y;\n            parts.push(\n              `<line x1=\"${p0.x.toFixed(1)}\" y1=\"${p0.y.toFixed(1)}\" x2=\"${cornerX.toFixed(1)}\" y2=\"${cornerY.toFixed(1)}\" stroke=\"${pal.guide}\" stroke-width=\"1.2\" stroke-dasharray=\"4 3\"/>`,\n              `<line x1=\"${cornerX.toFixed(1)}\" y1=\"${cornerY.toFixed(1)}\" x2=\"${p1.x.toFixed(1)}\" y2=\"${p1.y.toFixed(1)}\" stroke=\"${pal.guide}\" stroke-width=\"1.2\" stroke-dasharray=\"4 3\"/>`\n            );\n            if (dxPx > 54 && (isDraft || isHighlighted)) {\n              const mx = (p0.x + cornerX) / 2;\n              const my = cornerY + (p1.y >= p0.y ? -6 : 14);\n              parts.push(`<text x=\"${mx.toFixed(1)}\" y=\"${my.toFixed(1)}\" text-anchor=\"middle\" fill=\"#fde68a\" stroke=\"rgba(15,23,42,0.92)\" stroke-width=\"3\" paint-order=\"stroke\" font-size=\"10.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">ΔX ${esc(d.dxStr)}</text>`);\n            }\n            if (dyPx > 40 && (isDraft || isHighlighted)) {\n              const mx = cornerX + (p1.x >= p0.x ? 8 : -8);\n              const my = (cornerY + p1.y) / 2 + 4;\n              const anchor = p1.x >= p0.x ? \"start\" : \"end\";\n              parts.push(`<text x=\"${mx.toFixed(1)}\" y=\"${my.toFixed(1)}\" text-anchor=\"${anchor}\" fill=\"#bae6fd\" stroke=\"rgba(15,23,42,0.92)\" stroke-width=\"3\" paint-order=\"stroke\" font-size=\"10.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">ΔY ${esc(d.dyStr)}</text>`);\n            }\n          }\n        }\n\n        // Main line (dark contrast halo + distinct palette foreground stroke)\n        const dashAttr = isDraft ? ` stroke-dasharray=\"7 4\"` : \"\";\n        parts.push(\n          `<line x1=\"${p0.x.toFixed(1)}\" y1=\"${p0.y.toFixed(1)}\" x2=\"${p1.x.toFixed(1)}\" y2=\"${p1.y.toFixed(1)}\" stroke=\"rgba(15,23,42,0.78)\" stroke-width=\"${haloW}\" stroke-linecap=\"round\"/>`,\n          `<line x1=\"${p0.x.toFixed(1)}\" y1=\"${p0.y.toFixed(1)}\" x2=\"${p1.x.toFixed(1)}\" y2=\"${p1.y.toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"${lineW}\" stroke-linecap=\"round\"${dashAttr}/>`\n        );\n\n        // Origin & Endpoint markers in this measurement's distinct color\n        parts.push(\n          `<circle cx=\"${p0.x.toFixed(1)}\" cy=\"${p0.y.toFixed(1)}\" r=\"${isHighlighted ? 6.5 : 5}\" fill=\"${pal.soft}\" stroke=\"${pal.stroke}\" stroke-width=\"1.8\"/>`,\n          `<line x1=\"${(p0.x - 9).toFixed(1)}\" y1=\"${p0.y.toFixed(1)}\" x2=\"${(p0.x + 9).toFixed(1)}\" y2=\"${p0.y.toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"1.4\"/>`,\n          `<line x1=\"${p0.x.toFixed(1)}\" y1=\"${(p0.y - 9).toFixed(1)}\" x2=\"${p0.x.toFixed(1)}\" y2=\"${(p0.y + 9).toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"1.4\"/>`,\n          `<circle cx=\"${p1.x.toFixed(1)}\" cy=\"${p1.y.toFixed(1)}\" r=\"${isHighlighted ? 5.8 : 4.5}\" fill=\"${pal.stroke}\" stroke=\"#ffffff\" stroke-width=\"1.5\"/>`,\n          `<line x1=\"${(p1.x - 9).toFixed(1)}\" y1=\"${p1.y.toFixed(1)}\" x2=\"${(p1.x + 9).toFixed(1)}\" y2=\"${p1.y.toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"1.2\"/>`,\n          `<line x1=\"${p1.x.toFixed(1)}\" y1=\"${(p1.y - 9).toFixed(1)}\" x2=\"${p1.x.toFixed(1)}\" y2=\"${(p1.y + 9).toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"1.2\"/>`\n        );\n\n        // Floating midpoint dimension pill with #N colored index chip!\n        const snapPrefix = snap === \"H\" ? \"水平 \" : (snap === \"V\" ? \"垂直 \" : (snap === \"D45\" ? \"45° \" : \"\"));\n        const idxLbl = `#${seg.seq}`;\n        const valLbl = `${snapPrefix}${d.distStr} ${d.unit}`;\n        const idxW = idxLbl.length * 7.2 + 10;\n        const valW = valLbl.length * 7.2 + 12;\n        const totalW = idxW + valW + 4;\n        const midX = Math.max(totalW / 2 + 8, Math.min(W - totalW / 2 - 8, (p0.x + p1.x) / 2));\n        const midY = Math.max(26, Math.min(H - 16, (p0.y + p1.y) / 2 - 14));\n        const bx = midX - totalW / 2;\n        const by = midY - 13;\n\n        parts.push(\n          `<rect x=\"${bx.toFixed(1)}\" y=\"${by.toFixed(1)}\" width=\"${totalW.toFixed(1)}\" height=\"21\" rx=\"5\" fill=\"rgba(15,23,42,0.93)\" stroke=\"${pal.stroke}\" stroke-width=\"${isHighlighted ? 2.2 : 1.5}\"/>`,\n          `<rect x=\"${(bx + 2).toFixed(1)}\" y=\"${(by + 2).toFixed(1)}\" width=\"${idxW.toFixed(1)}\" height=\"17\" rx=\"3.5\" fill=\"${pal.badgeBg}\"/>`,\n          `<text x=\"${(bx + 2 + idxW / 2).toFixed(1)}\" y=\"${(by + 14).toFixed(1)}\" text-anchor=\"middle\" fill=\"#ffffff\" font-size=\"10.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">${esc(idxLbl)}</text>`,\n          `<text x=\"${(bx + idxW + 4 + valW / 2).toFixed(1)}\" y=\"${(by + 14.5).toFixed(1)}\" text-anchor=\"middle\" fill=\"#ffffff\" font-size=\"11.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">${esc(valLbl)}</text>`\n        );\n      }\n\n      async function drawOverlay(forceRefreshBBox) {\n        const mySeq = ++drawSeq;\n        if (isCurrently3D() || !shouldRenderOverlay()) {\n          svgEl.classList.remove(\"open\");\n          svgEl.innerHTML = \"\";\n          if (isCurrently3D()) {\n            hudEl.classList.remove(\"open\");\n            listCardEl.classList.remove(\"open\");\n          } else {\n            renderHud(null);\n          }\n          return;\n        }\n\n        const rect = syncSvgRect();\n        if (!rect) {\n          svgEl.classList.remove(\"open\");\n          renderHud(null);\n          return;\n        }\n\n        if (forceRefreshBBox || !cachedCamBBox) {\n          const bb = await bridge.get2DCameraBBox();\n          // Abort if view switched to 3D or a newer draw superseded this async call!\n          if (mySeq !== drawSeq || isCurrently3D()) {\n            svgEl.classList.remove(\"open\");\n            svgEl.innerHTML = \"\";\n            return;\n          }\n          if (bb) {\n            cachedCamBBox = bb;\n            isIn3DView = false;\n          } else {\n            enter3DSuspend({ silent: true });\n            return;\n          }\n        }\n\n        svgEl.classList.add(\"open\");\n        renderHud(rect);\n\n        const bbox = cachedCamBBox;\n        const W = rect.width;\n        const H = rect.height;\n\n        // Self-calibrate X mirror direction from live cursor\n        let xInv = !bridge.isTopView;\n        const spanX = bbox.maxX - bbox.minX;\n        const cursor = bridge.lastCursorMm;\n        if (cursor && Number.isFinite(cursor.mouseX) && spanX !== 0) {\n          const curRelX = (cursor.mouseX - rect.left) / W;\n          const predNorm = (cursor.x * MM_TO_MIL - bbox.minX) / spanX;\n          const predInv = (bbox.maxX - cursor.x * MM_TO_MIL) / spanX;\n          if (Math.abs(predInv - curRelX) + 0.02 < Math.abs(predNorm - curRelX)) xInv = true;\n          else if (Math.abs(predNorm - curRelX) + 0.02 < Math.abs(predInv - curRelX)) xInv = false;\n        } else {\n          xInv = lastXInverted;\n        }\n        lastXInverted = xInv;\n\n        const parts = [];\n\n        // 1. Draw all saved measurements (each with its own distinct color!)\n        if (annotationsVisible && measurements.length > 0) {\n          for (const seg of measurements) {\n            buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, {\n              isDraft: false,\n              isHighlighted: hoverHighlightId === seg.id\n            });\n          }\n        }\n\n        // 2. Draw active picking state (aiming crosshair OR live rubber-band draft)\n        if (pickingActive) {\n          const nextPal = getNextPalette();\n          if (!draftStartMm) {\n            if (cursor) {\n              const cp = pcbMmToScreenPx(cursor.x, cursor.y, bbox, rect, xInv);\n              const d = formatCoordData(cursor, null, coordUnit);\n              const lbl = `#${nextSeq}  X ${d.xStr}  Y ${d.yStr} ${d.unit}`;\n              const boxW = lbl.length * 6.9 + 14;\n              const lx = Math.min(W - boxW - 10, Math.max(10, cp.x + 14));\n              const ly = Math.max(26, cp.y - 14);\n              parts.push(\n                `<line x1=\"0\" y1=\"${cp.y.toFixed(1)}\" x2=\"${W}\" y2=\"${cp.y.toFixed(1)}\" stroke=\"${nextPal.guide}\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/>`,\n                `<line x1=\"${cp.x.toFixed(1)}\" y1=\"0\" x2=\"${cp.x.toFixed(1)}\" y2=\"${H}\" stroke=\"${nextPal.guide}\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/>`,\n                `<circle cx=\"${cp.x.toFixed(1)}\" cy=\"${cp.y.toFixed(1)}\" r=\"4.5\" fill=\"none\" stroke=\"${nextPal.stroke}\" stroke-width=\"1.8\"/>`,\n                `<rect x=\"${lx.toFixed(1)}\" y=\"${(ly - 15).toFixed(1)}\" width=\"${boxW.toFixed(1)}\" height=\"20\" rx=\"4\" fill=\"rgba(15,23,42,0.9)\" stroke=\"${nextPal.stroke}\" stroke-width=\"1.1\"/>`,\n                `<text x=\"${(lx + 7).toFixed(1)}\" y=\"${(ly - 1).toFixed(1)}\" fill=\"#f8fafc\" font-size=\"11\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">${esc(lbl)}</text>`\n              );\n            }\n          } else {\n            const endObj = cursor\n              ? snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {\n                  autoSnap,\n                  shiftKey: shiftDown,\n                  altKey: altDown\n                })\n              : null;\n            if (endObj) {\n              buildSegmentSvg(\n                parts,\n                { seq: nextSeq, colorIdx: nextSeq - 1, start: draftStartMm, end: endObj },\n                bbox,\n                rect,\n                xInv,\n                W,\n                H,\n                { isDraft: true, isHighlighted: false }\n              );\n            } else {\n              const p0 = pcbMmToScreenPx(draftStartMm.x, draftStartMm.y, bbox, rect, xInv);\n              parts.push(\n                `<circle cx=\"${p0.x.toFixed(1)}\" cy=\"${p0.y.toFixed(1)}\" r=\"6\" fill=\"${nextPal.soft}\" stroke=\"${nextPal.stroke}\" stroke-width=\"1.8\"/>`\n              );\n            }\n          }\n        }\n\n        svgEl.innerHTML = parts.join(\"\");\n      }\n\n      function scheduleDraw(refreshBBox) {\n        if (isCurrently3D()) return;\n        if (refreshBBox) {\n          if (bboxRaf) return;\n          bboxRaf = requestAnimationFrame(() => {\n            bboxRaf = 0;\n            drawOverlay(true);\n          });\n        } else {\n          if (renderRaf) return;\n          renderRaf = requestAnimationFrame(() => {\n            renderRaf = 0;\n            drawOverlay(false);\n          });\n        }\n      }\n\n      /* ===== ERP 2D <-> 3D Clean Handoff ===== */\n      function enter3DSuspend(opts) {\n        const { silent = false } = opts || {};\n        const wasPicking = pickingActive;\n        const hadSaved = measurements.length > 0;\n        const wasAlready3D = isIn3DView && !wasPicking && !svgEl.classList.contains(\"open\") && !hudEl.classList.contains(\"open\") && !listCardEl.classList.contains(\"open\");\n\n        clearModeSettleTimers();\n        if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }\n        if (bboxRaf) { cancelAnimationFrame(bboxRaf); bboxRaf = 0; }\n        drawSeq++;\n\n        isIn3DView = true;\n        cachedCamBBox = null;\n        pickingActive = false;\n        draftStartMm = null;\n        pointerDownPos = null;\n        rightDownPos = null;\n        shiftDown = false;\n        altDown = false;\n\n        const canvas = bridge.getCanvas();\n        if (canvas && canvas.style.cursor === \"crosshair\") {\n          canvas.style.cursor = \"\";\n        }\n\n        // Hide all 2D-only overlays so 3D viewport stays 100% clean and zero-overhead\n        svgEl.classList.remove(\"open\");\n        svgEl.innerHTML = \"\";\n        hudEl.classList.remove(\"open\");\n        listCardEl.classList.remove(\"open\");\n\n        // Force-disable WebGL 2D ruler in 3D mode to prevent WebGL depth/tick corruption!\n        if (engineRulerApplied) {\n          setEngineRulerState(false);\n        }\n\n        updateDockBadge();\n        if (!silent && !wasAlready3D && (wasPicking || hadSaved)) {\n          if (hadSaved) {\n            ui.toast(`已切至 3D 视图，2D 测距已自动暂停（已保留 ${measurements.length} 条标注，切回 2D 自动恢复）`, 3000);\n          } else {\n            ui.toast(\"已切至 3D 视图，2D 测距已自动退出\", 2200);\n          }\n        }\n      }\n\n      function onReturnTo2D() {\n        clearModeSettleTimers();\n        isIn3DView = false;\n        cachedCamBBox = null;\n        if (engineRulerWanted && (pickingActive || measurements.length > 0)) {\n          setEngineRulerState(true);\n        }\n        syncListCard();\n        if (measurements.length > 0 && annotationsVisible) {\n          // Wait briefly for ERP's 2D camera transition to finish before fetching bbox\n          modeSettleTimers.push(setTimeout(() => {\n            if (!isCurrently3D()) scheduleDraw(true);\n          }, 90));\n          modeSettleTimers.push(setTimeout(() => {\n            if (!isCurrently3D()) scheduleDraw(true);\n          }, 260));\n        }\n      }\n\n      /* ===== Actions ===== */\n      async function activatePicking() {\n        if (!bridge.bus || !bridge.getCanvas()) {\n          ui.toast(\"3D 引擎尚未就绪，请等待页面加载完成\");\n          return;\n        }\n        clearModeSettleTimers();\n        const res = await bridge.ensure2DMode();\n        if (!res.bbox) {\n          ui.toast(\"未能切换至 2D 视图，请先手动点击页面顶部的「2D」按钮后再测距\", 3200);\n          return;\n        }\n        cachedCamBBox = res.bbox;\n        isIn3DView = false;\n        // Wait for ERP's native measure to deactivate BEFORE applying crosshair cursor (fixes async cursor overwrite!)\n        await bridge.rpc(\"/engine/measure/deactive\", { clearContent: true }, 400).catch(() => {});\n\n        pickingActive = true;\n        annotationsVisible = true;\n        draftStartMm = null;\n        pointerDownPos = null;\n        rightDownPos = null;\n\n        const canvas = bridge.getCanvas();\n        if (canvas) canvas.style.cursor = \"crosshair\";\n        if (engineRulerWanted) {\n          setEngineRulerState(true);\n        }\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(true);\n\n        if (res.switched) {\n          ui.toast(\"已同步切至 2D 视图，左键连续点击可留下多条不同颜色测量（切回 3D 自动暂停）\");\n        } else {\n          ui.toast(\"多次测距已开启：点起点→点终点自动留存，继续点画下一条（Esc 结束取点）\");\n        }\n      }\n\n      async function deactivatePicking(opts) {\n        const { clearAll = false, silent = false } = opts || {};\n        pickingActive = false;\n        draftStartMm = null;\n        pointerDownPos = null;\n        rightDownPos = null;\n        const canvas = bridge.getCanvas();\n        if (canvas && canvas.style.cursor === \"crosshair\") canvas.style.cursor = \"\";\n        if (clearAll) {\n          measurements = [];\n          nextSeq = 1;\n          hoverHighlightId = null;\n        }\n        if (clearAll && (engineRulerWanted || engineRulerApplied)) {\n          engineRulerWanted = false;\n          await setEngineRulerState(false);\n        }\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(false);\n        if (!silent) {\n          ui.toast(\n            measurements.length > 0\n              ? `已结束取点（画布保留 ${measurements.length} 条彩色标注，随时可点「清空」）`\n              : \"已退出测距模式\"\n          );\n        }\n      }\n\n      function removeMeasurement(id) {\n        measurements = measurements.filter((m) => m.id !== id);\n        if (hoverHighlightId === id) hoverHighlightId = null;\n        if (measurements.length === 0) nextSeq = 1;\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(false);\n      }\n\n      function clearAllMeasurements() {\n        draftStartMm = null;\n        measurements = [];\n        nextSeq = 1;\n        hoverHighlightId = null;\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(false);\n        ui.toast(\"已清空全部测量标注\");\n      }\n\n      function undoLast() {\n        if (draftStartMm) {\n          draftStartMm = null;\n          scheduleDraw(false);\n          ui.toast(\"已取消当前未完成起点\");\n          return;\n        }\n        if (measurements.length > 0) {\n          const removed = measurements.pop();\n          if (measurements.length === 0) nextSeq = 1;\n          updateDockBadge();\n          syncListCard();\n          scheduleDraw(false);\n          ui.toast(`已撤销测量 #${removed.seq}`);\n        }\n      }\n\n      async function copyMeasurements(list) {\n        const arr = list && list.length ? list : measurements;\n        if (arr.length === 0) {\n          ui.toast(\"当前没有可复制的测量记录\");\n          return;\n        }\n        const lines = arr.map((m) => {\n          const d0 = formatCoordData(m.start, null, coordUnit);\n          const d1 = formatCoordData(m.end, m.start, coordUnit);\n          return `#${m.seq} 直线=${d1.distStr}${d1.unit} (ΔX=${d1.dxStr}, ΔY=${d1.dyStr}, 角度=${d1.angStr}) | 起点(${d0.xStr},${d0.yStr}) -> 终点(${d1.xStr},${d1.yStr})`;\n        });\n        const text = lines.join(\"\\n\");\n        try {\n          await navigator.clipboard.writeText(text);\n          ui.toast(arr.length === 1 ? `已复制 #${arr[0].seq} 测量结果` : `已复制全部 ${arr.length} 条测量结果`);\n        } catch {\n          ui.toast(\"剪贴板不可用：\" + lines[0]);\n        }\n      }\n\n      /* ===== Button Bindings ===== */\n      btnUnit.addEventListener(\"click\", async () => {\n        coordUnit = coordUnit === \"mm\" ? \"mil\" : \"mm\";\n        storage.set(\"unit\", coordUnit);\n        if (engineRulerApplied && !isCurrently3D()) {\n          await bridge.rpc(\"/engine/scene/setUnit\", coordUnit, 500).catch(() => {});\n          await bridge.requestRender();\n        }\n        syncListCard();\n        scheduleDraw(false);\n      });\n\n      btnSnap.addEventListener(\"click\", () => {\n        autoSnap = !autoSnap;\n        storage.set(\"autoSnap\", autoSnap);\n        scheduleDraw(false);\n        ui.toast(autoSnap ? \"已开启水平/垂直自动吸附（按住 Alt 临时自由角度）\" : \"已关闭自动吸附（按住 Shift 仍可锁 0°/45°/90°）\");\n      });\n\n      btnRuler.addEventListener(\"click\", async () => {\n        if (isCurrently3D()) {\n          ui.toast(\"画布边缘标尺仅在 2D 视图下可用\");\n          return;\n        }\n        engineRulerWanted = !engineRulerWanted;\n        await setEngineRulerState(engineRulerWanted);\n        renderHud(syncSvgRect());\n        ui.toast(engineRulerWanted ? `已开启画布边缘刻度标尺 (${coordUnit}，切至 3D 自动关闭)` : \"已关闭画布边缘刻度标尺\");\n      });\n\n      btnUndo.addEventListener(\"click\", () => undoLast());\n      btnCopy.addEventListener(\"click\", () => copyMeasurements(measurements));\n      btnClear.addEventListener(\"click\", () => clearAllMeasurements());\n      btnExit.addEventListener(\"click\", () => deactivatePicking({ clearAll: false }));\n\n      btnMlVis.addEventListener(\"click\", () => {\n        annotationsVisible = !annotationsVisible;\n        syncListCard();\n        scheduleDraw(false);\n      });\n\n      btnMlCollapse.addEventListener(\"click\", () => {\n        listCollapsed = !listCollapsed;\n        syncListCard();\n      });\n\n      btnMlClearAll.addEventListener(\"click\", () => clearAllMeasurements());\n\n      /* ===== Canvas & Keyboard Listeners (Zero-Interference in 3D!) ===== */\n      function onCanvasPointerDown(e) {\n        if (!pickingActive || isCurrently3D()) return;\n        if (e.button === 0) {\n          pointerDownPos = { x: e.clientX, y: e.clientY };\n        } else if (e.button === 2) {\n          rightDownPos = { x: e.clientX, y: e.clientY };\n        }\n      }\n\n      function onCanvasPointerUp(e) {\n        if (!pickingActive || isCurrently3D()) {\n          pointerDownPos = null;\n          rightDownPos = null;\n          return;\n        }\n\n        // Right-click (without drag): cancel current draft point first\n        if (e.button === 2 && rightDownPos) {\n          const movedR = Math.hypot(e.clientX - rightDownPos.x, e.clientY - rightDownPos.y);\n          rightDownPos = null;\n          if (movedR < 5 && draftStartMm) {\n            draftStartMm = null;\n            scheduleDraw(false);\n            ui.toast(\"已取消当前未完成起点\");\n          }\n          return;\n        }\n\n        if (e.button !== 0 || !pointerDownPos) return;\n        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);\n        pointerDownPos = null;\n        if (moved >= 5 || isCurrently3D()) return; // Panning >=5px never drops a point!\n\n        const cursor = bridge.lastCursorMm;\n        if (!cursor) return;\n\n        if (!draftStartMm) {\n          // Click 1: start a new measurement in next distinct color\n          draftStartMm = { x: cursor.x, y: cursor.y };\n          scheduleDraw(false);\n        } else {\n          // Click 2: commit snapped measurement and immediately get ready for next one!\n          const rect = syncSvgRect();\n          const snapped = snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {\n            autoSnap,\n            shiftKey: e.shiftKey || shiftDown,\n            altKey: e.altKey || altDown\n          });\n          const seq = nextSeq++;\n          const colorIdx = seq - 1;\n          const rec = {\n            id: `${Date.now()}_${seq}`,\n            seq,\n            colorIdx,\n            start: { x: draftStartMm.x, y: draftStartMm.y },\n            end: snapped\n          };\n          measurements.push(rec);\n          draftStartMm = null;\n          annotationsVisible = true;\n\n          const d = formatCoordData(rec.end, rec.start, coordUnit);\n          const pal = getPaletteByIdx(colorIdx);\n          updateDockBadge();\n          syncListCard();\n          scheduleDraw(false);\n          ui.toast(`已留存 #${seq} (${pal.name})：${d.distStr} ${d.unit} · 继续点击可测下一条`);\n        }\n      }\n\n      function onCanvasPointerCancel() {\n        pointerDownPos = null;\n        rightDownPos = null;\n      }\n\n      function onCanvasPointerMove(e) {\n        if (isCurrently3D()) return;\n        if (e.buttons !== 0 && shouldRenderOverlay()) {\n          scheduleDraw(true);\n        }\n      }\n\n      function onCanvasWheel() {\n        if (isCurrently3D()) return;\n        if (shouldRenderOverlay()) scheduleDraw(true);\n      }\n\n      function onCanvasContextMenu(e) {\n        if (pickingActive && !isCurrently3D() && draftStartMm) {\n          e.preventDefault();\n        }\n      }\n\n      function attachCanvas(canvas) {\n        if (boundCanvas === canvas) return;\n        detachCanvas();\n        if (!canvas) return;\n        boundCanvas = canvas;\n        canvas.addEventListener(\"pointerdown\", onCanvasPointerDown, true);\n        canvas.addEventListener(\"pointerup\", onCanvasPointerUp, true);\n        canvas.addEventListener(\"pointercancel\", onCanvasPointerCancel, true);\n        canvas.addEventListener(\"pointermove\", onCanvasPointerMove, true);\n        canvas.addEventListener(\"wheel\", onCanvasWheel, { passive: true });\n        canvas.addEventListener(\"contextmenu\", onCanvasContextMenu, true);\n\n        if (typeof ResizeObserver === \"function\") {\n          resizeObserver = new ResizeObserver(() => {\n            if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);\n          });\n          resizeObserver.observe(canvas);\n        }\n        if (pickingActive && !isCurrently3D()) canvas.style.cursor = \"crosshair\";\n      }\n\n      function detachCanvas() {\n        if (!boundCanvas) return;\n        boundCanvas.removeEventListener(\"pointerdown\", onCanvasPointerDown, true);\n        boundCanvas.removeEventListener(\"pointerup\", onCanvasPointerUp, true);\n        boundCanvas.removeEventListener(\"pointercancel\", onCanvasPointerCancel, true);\n        boundCanvas.removeEventListener(\"pointermove\", onCanvasPointerMove, true);\n        boundCanvas.removeEventListener(\"wheel\", onCanvasWheel);\n        boundCanvas.removeEventListener(\"contextmenu\", onCanvasContextMenu, true);\n        if (boundCanvas.style.cursor === \"crosshair\") boundCanvas.style.cursor = \"\";\n        boundCanvas = null;\n        if (resizeObserver) {\n          resizeObserver.disconnect();\n          resizeObserver = null;\n        }\n      }\n\n      function onKeyDown(e) {\n        if (!pickingActive || isCurrently3D()) return;\n        if (e.key === \"Shift\" && !shiftDown) {\n          shiftDown = true;\n          if (draftStartMm) scheduleDraw(false);\n        }\n        if (e.key === \"Alt\" && !altDown) {\n          altDown = true;\n          if (draftStartMm) scheduleDraw(false);\n        }\n        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === \"z\") {\n          if (draftStartMm || measurements.length > 0) {\n            e.preventDefault();\n            e.stopPropagation();\n            undoLast();\n          }\n        }\n        if (e.key === \"Escape\") {\n          e.preventDefault();\n          e.stopPropagation();\n          if (draftStartMm) {\n            draftStartMm = null;\n            scheduleDraw(false);\n            ui.toast(\"已取消当前未完成起点（再按 Esc 结束取点）\");\n          } else {\n            deactivatePicking({ clearAll: false });\n          }\n        }\n      }\n\n      function onKeyUp(e) {\n        if (e.key === \"Shift\" && shiftDown) {\n          shiftDown = false;\n          if (pickingActive && !isCurrently3D() && draftStartMm) scheduleDraw(false);\n        }\n        if (e.key === \"Alt\" && altDown) {\n          altDown = false;\n          if (pickingActive && !isCurrently3D() && draftStartMm) scheduleDraw(false);\n        }\n      }\n\n      function onWindowBlur() {\n        pointerDownPos = null;\n        rightDownPos = null;\n        shiftDown = false;\n        altDown = false;\n      }\n\n      function onWindowResize() {\n        if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);\n      }\n\n      window.addEventListener(\"keydown\", onKeyDown, true);\n      window.addEventListener(\"keyup\", onKeyUp);\n      window.addEventListener(\"blur\", onWindowBlur);\n      window.addEventListener(\"resize\", onWindowResize);\n\n      // Attach to current canvas and react to SPA canvas remounts / engine events\n      attachCanvas(bridge.getCanvas());\n      const offCanvas = bus.on(\"engine:canvasChanged\", (c) => attachCanvas(c));\n      const offMouse = bus.on(\"engine:mouseMoved\", () => {\n        if (pickingActive && !isCurrently3D()) scheduleDraw(false);\n      });\n      const offCam = bus.on(\"engine:cameraUpdate\", () => {\n        if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);\n      });\n      const offMode = bus.on(\"camera:mode\", (ev) => {\n        if (ev && ev.is2D === false) {\n          enter3DSuspend({ silent: false });\n        } else if (ev && ev.is2D === true) {\n          onReturnTo2D();\n        }\n      });\n      const offSide = bus.on(\"camera:side\", () => {\n        if (!isCurrently3D() && shouldRenderOverlay()) {\n          cachedCamBBox = null;\n          scheduleDraw(true);\n        }\n      });\n\n      return {\n        isActive: () => pickingActive,\n        activate: () => activatePicking(),\n        deactivate: (opts) => deactivatePicking(opts),\n        toggle: () => (pickingActive ? deactivatePicking({ clearAll: false }) : activatePicking()),\n        clearAll: () => clearAllMeasurements(),\n        getMeasurements: () => measurements.slice(),\n        destroy() {\n          clearModeSettleTimers();\n          if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }\n          if (bboxRaf) { cancelAnimationFrame(bboxRaf); bboxRaf = 0; }\n          deactivatePicking({ clearAll: true, silent: true });\n          detachCanvas();\n          offCanvas();\n          offMouse();\n          offCam();\n          offMode();\n          offSide();\n          window.removeEventListener(\"keydown\", onKeyDown, true);\n          window.removeEventListener(\"keyup\", onKeyUp);\n          window.removeEventListener(\"blur\", onWindowBlur);\n          window.removeEventListener(\"resize\", onWindowResize);\n          svgEl.remove();\n          hudEl.remove();\n          listCardEl.remove();\n        }\n      };\n    }\n  };\n\n  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === \"function\") {\n    global.DFMPlatform.definePlugin(measureModuleDef);\n  } else if (global.DFMPlatform && typeof global.DFMPlatform.registerModule === \"function\") {\n    global.DFMPlatform.registerModule(measureModuleDef);\n  } else {\n    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];\n    global.__DFM_PENDING_MODULES__.push(measureModuleDef);\n  }\n})(window);\n", "hide-tht": "/**\n * SMT DFM Platform Module: Hide THT / Through-Hole Components Only (v1.0.0 · SDK v1)\n * - One-click hides ONLY THT / Wave / Manual / DIP plug-in components while keeping SMT visible\n * - Works on JLC ERP (React Context / loadData / engine RPC) and local render_preview.html\n * - Zero Emoji, pure hand-drawn SVG icon, custom Amber Stripes 3D Trophy Pedestal\n */\n(function (global) {\n  \"use strict\";\n\n  const pluginSpec = {\n    apiVersion: 1,\n    id: \"hide-tht\",\n    name: \"仅隐藏插件\",\n    shortName: \"藏插件\",\n    version: \"1.0.0\",\n    category: \"视图过滤\",\n    author: \"SMT DFM Team\",\n    shortcut: \"H\",\n    defaultEnabled: true,\n    description: \"一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，保留全部 SMT 贴片器件可见，方便专注检查贴片布局与极性。\",\n    highlights: [\n      \"精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示\",\n      \"支持快捷键 H 一键快速切换，悬浮条角标实时显示已隐藏插件数量\",\n      \"兼容 3D 与 2D 视图，停用或卸载插件时自动恢复全部被隐藏的插件\"\n    ],\n    usage: [\n      \"1. 点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件\",\n      \"2. 再次点击或按 H，立即恢复全部插件显示\"\n    ],\n    tags: [\"仅隐藏插件\", \"THT\", \"SMT专注\", \"快捷键 H\"],\n    // Hand-drawn SVG: Through-hole component with diagonal hide slash (ZERO Emoji!)\n    icon: `<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"4\" width=\"12\" height=\"9\" rx=\"2\"></rect><line x1=\"9\" y1=\"13\" x2=\"9\" y2=\"20\"></line><line x1=\"15\" y1=\"13\" x2=\"15\" y2=\"20\"></line><line x1=\"3\" y1=\"3\" x2=\"21\" y2=\"21\"></line></svg>`,\n\n    // Custom 3D Trophy Showcase Pedestal (Amber Industrial Stripes!)\n    pedestal: {\n      preset: \"gallery-white\",\n      depth: 48,\n      thickness: 38,\n      plaqueText: \"THT FILTER\",\n      pattern: \"stripes\"\n    },\n\n    mount(ctx) {\n      let hidingPlugins = false;\n      let hiddenIds = [];\n\n      function getLocalCheckbox() {\n        const el = document.getElementById(\"chk-hide-plugin\");\n        return el && el.type === \"checkbox\" ? el : null;\n      }\n\n      async function applyHide(hide) {\n        // 1. Local render_preview.html native sync path\n        const localChk = getLocalCheckbox();\n        if (localChk) {\n          hidingPlugins = Boolean(hide);\n          if (localChk.checked !== hidingPlugins) {\n            localChk.checked = hidingPlugins;\n            if (typeof localChk.onchange === \"function\") {\n              await localChk.onchange();\n            } else {\n              localChk.dispatchEvent(new Event(\"change\", { bubbles: true }));\n            }\n          }\n          ctx.ui.setButtonActive(hidingPlugins);\n          return;\n        }\n\n        // 2. JLC ERP 3D/2D Engine path (via SDK bridge.getComponents + setModelsVisible)\n        if (hide) {\n          const comps = ctx.bridge.getComponents();\n          const pluginIds = comps\n            .filter((c) => c && c.isPlugin && c.uniqueId)\n            .map((c) => c.uniqueId);\n\n          if (pluginIds.length === 0) {\n            ctx.ui.toast(\n              comps.length === 0\n                ? \"暂未检测到器件清单，请等待 ERP 3D 模型加载完成后重试\"\n                : \"当前板子未检测到 THT / 插装插件器件（均为 SMT 贴片）\"\n            );\n            hidingPlugins = false;\n            ctx.ui.setButtonActive(false);\n            ctx.ui.setButtonBadge(0);\n            return;\n          }\n\n          await ctx.bridge.setModelsVisible(pluginIds, false);\n          hiddenIds = pluginIds;\n          hidingPlugins = true;\n          ctx.ui.setButtonActive(true);\n          ctx.ui.setButtonBadge(pluginIds.length);\n          ctx.ui.toast(`已仅隐藏 ${pluginIds.length} 个插件器件（保留 SMT 贴片显示）`);\n        } else {\n          const toRestore = hiddenIds.slice();\n          if (toRestore.length === 0) {\n            const comps = ctx.bridge.getComponents();\n            for (const c of comps) {\n              if (c && c.isPlugin && c.uniqueId) toRestore.push(c.uniqueId);\n            }\n          }\n          if (toRestore.length > 0) {\n            await ctx.bridge.setModelsVisible(toRestore, true);\n          }\n          hiddenIds = [];\n          hidingPlugins = false;\n          ctx.ui.setButtonActive(false);\n          ctx.ui.setButtonBadge(0);\n          ctx.ui.toast(toRestore.length > 0 ? `已恢复显示 ${toRestore.length} 个插件器件` : \"已恢复全部器件显示\");\n        }\n      }\n\n      // If ERP reloads board data while hide-tht is active, re-apply automatically\n      ctx.on(\"data:web\", () => {\n        if (hidingPlugins) {\n          setTimeout(() => applyHide(true), 600);\n        }\n      });\n\n      // Cleanup: restore hidden THT components if plugin is disabled or uninstalled\n      ctx.onDispose(() => {\n        if (hidingPlugins && hiddenIds.length > 0) {\n          ctx.bridge.setModelsVisible(hiddenIds, true).catch(() => {});\n        }\n        hidingPlugins = false;\n        hiddenIds = [];\n      });\n\n      return {\n        isActive: () => hidingPlugins,\n        activate: () => applyHide(true),\n        deactivate: () => applyHide(false),\n        toggle: () => applyHide(!hidingPlugins)\n      };\n    }\n  };\n\n  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === \"function\") {\n    global.DFMPlatform.definePlugin(pluginSpec);\n  } else {\n    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];\n    global.__DFM_PENDING_MODULES__.push(pluginSpec);\n  }\n})(window);\n", "bom-lcsc": "/**\n * SMT DFM Platform Module: BOM LCSC C-Code Click-to-Copy & Double-Click-to-Open (v1.0.0 · SDK v1)\n * - Single-click any C-code (e.g. C1525, C2906291) in the BOM table -> copies to clipboard\n * - Double-click any C-code -> opens the corresponding LCSC Mall product page in a new tab\n * - 100% React virtual-scroll safe: never mutates child text nodes inside ERP table cells!\n * - Zero Emoji, hand-drawn SVG icon, custom Emerald Circuit 3D Trophy Pedestal\n */\n(function (global) {\n  \"use strict\";\n\n  const LCSC_RE = /^C\\d{2,}$/i;\n\n  async function copyTextReliable(text) {\n    try {\n      if (navigator.clipboard && typeof navigator.clipboard.writeText === \"function\") {\n        await navigator.clipboard.writeText(text);\n        return true;\n      }\n    } catch {}\n    try {\n      const ta = document.createElement(\"textarea\");\n      ta.value = text;\n      ta.style.cssText = \"position:fixed;left:-9999px;top:-9999px;opacity:0;\";\n      document.body.appendChild(ta);\n      ta.focus();\n      ta.select();\n      const ok = document.execCommand(\"copy\");\n      ta.remove();\n      return ok;\n    } catch {\n      return false;\n    }\n  }\n\n  function extractCodeFromCell(el) {\n    if (!el || !el.textContent) return \"\";\n    if (el.closest && (el.closest(\"#dfm-platform-root\") || el.closest(\".lcsc-code-chip\"))) return \"\";\n    const txt = el.textContent.trim();\n    if (!LCSC_RE.test(txt)) return \"\";\n    const norm = txt.toUpperCase();\n    return norm === \"C00000\" ? \"\" : norm;\n  }\n\n  const pluginSpec = {\n    apiVersion: 1,\n    id: \"bom-lcsc\",\n    name: \"BOM C编号快查\",\n    shortName: \"C编号\",\n    version: \"1.0.0\",\n    category: \"BOM 效率\",\n    author: \"SMT DFM Team\",\n    shortcut: \"\",\n    defaultEnabled: true,\n    description: \"自动识别 BOM 表中的立创商城 C 编号：单击静默复制编号到剪贴板，双击直接跳转立创商城对应器件详情页。\",\n    highlights: [\n      \"BOM 表格内任意 C 编号单击即复制，带绿色反馈与提示，不误跳网页\",\n      \"双击 C 编号直达立创商城对应器件页（so.szlcsc.com）\",\n      \"零侵入兼容 ERP 虚拟滚动表格，不破坏 React 节点与原表排版\"\n    ],\n    usage: [\n      \"1. 安装启用后自动生效（点击悬浮条图标可临时开关增强模式）\",\n      \"2. 在 BOM 表格中单击 C 编号复制，双击打开立创商城器件页\"\n    ],\n    tags: [\"BOM\", \"C编号\", \"单击复制\", \"立创商城\"],\n    // Hand-drawn SVG: Chip / Barcode + External Link (ZERO Emoji!)\n    icon: `<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\"></rect><path d=\"M10.5 9.5a2.5 2.5 0 1 0 0 5\"></path><path d=\"M15 9l6-6\"></path><polyline points=\"16 3 21 3 21 8\"></polyline></svg>`,\n\n    // Custom 3D Trophy Showcase Pedestal (Emerald PCB Circuit!)\n    pedestal: {\n      preset: \"gallery-white\",\n      depth: 46,\n      thickness: 38,\n      plaqueText: \"LCSC BOM\",\n      pattern: \"circuit\"\n    },\n\n    mount(ctx) {\n      let enabled = ctx.storage.get(\"active\", true) !== false;\n      let clickTimer = 0;\n      let scanTimer = 0;\n\n      function clearDecorations() {\n        for (const el of document.querySelectorAll(\".dfmp-lcsc-cell\")) {\n          el.classList.remove(\"dfmp-lcsc-cell\", \"dfmp-lcsc-copied\");\n          el.removeAttribute(\"data-dfmp-lcsc\");\n        }\n      }\n\n      function scanBomCells() {\n        if (!enabled) return;\n        const cells = document.querySelectorAll(\n          '[class*=\"dfm_table_body_td\"], table td, [role=\"gridcell\"]'\n        );\n        for (const cell of cells) {\n          // Only decorate leaf/simple cells without nested inputs/selects to keep React DOM 100% safe\n          if (cell.querySelector(\"input, select, button, .lcsc-code-chip\")) continue;\n          const code = extractCodeFromCell(cell);\n          if (code) {\n            if (cell.getAttribute(\"data-dfmp-lcsc\") !== code) {\n              cell.setAttribute(\"data-dfmp-lcsc\", code);\n              cell.classList.add(\"dfmp-lcsc-cell\");\n              cell.title = `单击复制 ${code} · 双击跳转立创商城器件页`;\n            }\n          } else if (cell.classList.contains(\"dfmp-lcsc-cell\")) {\n            cell.classList.remove(\"dfmp-lcsc-cell\", \"dfmp-lcsc-copied\");\n            cell.removeAttribute(\"data-dfmp-lcsc\");\n          }\n        }\n      }\n\n      function scheduleScan() {\n        if (!enabled || scanTimer) return;\n        scanTimer = setTimeout(() => {\n          scanTimer = 0;\n          scanBomCells();\n        }, 160);\n      }\n\n      function resolveTargetCell(target) {\n        if (!target || typeof target.closest !== \"function\") return null;\n        if (target.closest(\"#dfm-platform-root\") || target.closest(\".lcsc-code-chip\")) return null;\n        const decorated = target.closest(\".dfmp-lcsc-cell[data-dfmp-lcsc]\");\n        if (decorated) {\n          const code = extractCodeFromCell(decorated);\n          return code ? { el: decorated, code } : null;\n        }\n        const td = target.closest('[class*=\"dfm_table_body_td\"], td, [role=\"gridcell\"]');\n        if (td && !td.querySelector(\"input, select, button, .lcsc-code-chip\")) {\n          const code = extractCodeFromCell(td);\n          if (code) return { el: td, code };\n        }\n        return null;\n      }\n\n      function onDocClick(e) {\n        if (!enabled || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;\n        const hit = resolveTargetCell(e.target);\n        if (!hit) return;\n        e.stopPropagation();\n        clearTimeout(clickTimer);\n        clickTimer = setTimeout(() => {\n          clickTimer = 0;\n          hit.el.classList.add(\"dfmp-lcsc-copied\");\n          ctx.ui.toast(`已复制 ${hit.code}（双击跳转立创商城）`, 2200);\n          copyTextReliable(hit.code).catch(() => {});\n          setTimeout(() => hit.el.classList.remove(\"dfmp-lcsc-copied\"), 950);\n        }, 220);\n      }\n\n      function onDocDblClick(e) {\n        if (!enabled) return;\n        const hit = resolveTargetCell(e.target);\n        if (!hit) return;\n        e.stopPropagation();\n        e.preventDefault();\n        clearTimeout(clickTimer);\n        clickTimer = 0;\n        const url = `https://so.szlcsc.com/global.html?k=${encodeURIComponent(hit.code)}`;\n        window.open(url, \"_blank\", \"noopener,noreferrer\");\n        ctx.ui.toast(`正在立创商城打开 ${hit.code}`, 2200);\n      }\n\n      document.addEventListener(\"click\", onDocClick, true);\n      document.addEventListener(\"dblclick\", onDocDblClick, true);\n\n      const mo = new MutationObserver(() => scheduleScan());\n      if (document.body) {\n        mo.observe(document.body, { childList: true, subtree: true });\n      }\n\n      ctx.onDispose(() => {\n        clearTimeout(clickTimer);\n        clearTimeout(scanTimer);\n        document.removeEventListener(\"click\", onDocClick, true);\n        document.removeEventListener(\"dblclick\", onDocDblClick, true);\n        mo.disconnect();\n        clearDecorations();\n      });\n\n      function setEnabledState(next) {\n        enabled = Boolean(next);\n        ctx.storage.set(\"active\", enabled);\n        ctx.ui.setButtonActive(enabled);\n        if (enabled) {\n          scanBomCells();\n          ctx.ui.toast(\"已开启 BOM C编号快捷复制/跳转（单击复制 · 双击跳立创商城）\");\n        } else {\n          clearDecorations();\n          ctx.ui.toast(\"已暂停 BOM C编号快捷增强\");\n        }\n      }\n\n      ctx.ui.setButtonActive(enabled);\n      if (enabled) scheduleScan();\n\n      return {\n        isActive: () => enabled,\n        activate: () => setEnabledState(true),\n        deactivate: () => setEnabledState(false),\n        toggle: () => setEnabledState(!enabled)\n      };\n    }\n  };\n\n  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === \"function\") {\n    global.DFMPlatform.definePlugin(pluginSpec);\n  } else {\n    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];\n    global.__DFM_PENDING_MODULES__.push(pluginSpec);\n  }\n})(window);\n"};

  function gmFetchText(url, timeoutMs = 9000) {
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
    const fn = new Function("window", `${code}\n//# sourceURL=dfmp://${label}`);
    fn(pageWin);
    return true;
  }

  async function probeCoreManifest(baseUrl) {
    const primary = String(baseUrl || GM_getValue(CORE_URL_KEY, "") || DEFAULT_CORE_BASE_URL).trim().replace(/\/+$/, "");
    const bases = [primary];
    if (primary.includes("qpyfy/DFM")) {
      for (const m of CORE_MIRRORS) if (!bases.includes(m)) bases.push(m);
    }
    let lastErr = null;
    for (const b of bases) {
      try {
        const text = await gmFetchText(`${b}/manifest.json`, 7000);
        return { ok: true, manifest: JSON.parse(text), resolvedBaseUrl: b };
      } catch (err) {
        lastErr = err;
      }
    }
    return { ok: false, message: lastErr ? lastErr.message : "无法连接主插件更新源" };
  }

  async function applyCoreHotUpdate(baseUrl, preloadedManifest) {
    let manifest = preloadedManifest;
    let resolvedBase = String(baseUrl || DEFAULT_CORE_BASE_URL).trim().replace(/\/+$/, "");
    if (!manifest) {
      const p = await probeCoreManifest(resolvedBase);
      if (!p.ok) return p;
      manifest = p.manifest;
      resolvedBase = p.resolvedBaseUrl;
    }
    const coreJs = await gmFetchText(`${resolvedBase}/${String(manifest.core.js).replace(/^\/+/, "")}`, 12000);
    const css = manifest.core.css
      ? await gmFetchText(`${resolvedBase}/${String(manifest.core.css).replace(/^\/+/, "")}`, 12000).catch(() => "")
      : "";
    const coreCache = {
      version: (manifest.core && manifest.core.version) || manifest.platformVersion || BUILTIN_CORE_VERSION,
      baseUrl: resolvedBase,
      updatedAt: new Date().toISOString(),
      css,
      coreJs
    };
    GM_setValue(CORE_CACHE_KEY, coreCache);
    // Do NOT hot-swap CSS onto already-running older Core JS; both activate together on F5 reload!
    return { ok: true, version: coreCache.version, needsReload: true };
  }

  pageWin.__DFM_PLATFORM_HOST__ = {
    mode: "tampermonkey-standalone",
    modeLabel: "油猴独立版",
    defaultCoreBaseUrl: DEFAULT_CORE_BASE_URL,
    defaultRegistryUrl: DEFAULT_REGISTRY_URL,
    getInstalledCoreVersion() {
      const c = GM_getValue(CORE_CACHE_KEY, null);
      return (c && c.version) || BUILTIN_CORE_VERSION;
    },
    storageGet(key, fallback) { return GM_getValue(KV_PREFIX + key, fallback); },
    storageSet(key, val) { GM_setValue(KV_PREFIX + key, val); },
    setCoreBaseUrl(url) { GM_setValue(CORE_URL_KEY, String(url || "").trim().replace(/\/+$/, "")); },
    setRegistryUrl(url) { GM_setValue(REG_URL_KEY, String(url || "").trim().replace(/\/+$/, "")); },
    async fetchText(url) { return await gmFetchText(url, 10000); },
    execPluginCode(code, label) { return execInPage(code, label); },
    getInstalledPlugins() {
      const m = GM_getValue(PLUGINS_KEY, {});
      return (m && typeof m === "object") ? m : {};
    },
    saveInstalledPlugin(rec) {
      const m = this.getInstalledPlugins();
      m[rec.id] = rec;
      GM_setValue(PLUGINS_KEY, m);
    },
    removeInstalledPlugin(id) {
      const m = this.getInstalledPlugins();
      delete m[id];
      GM_setValue(PLUGINS_KEY, m);
    },
    async probeCoreUpdate(baseUrl) { return await probeCoreManifest(baseUrl); },
    async applyCoreUpdate(baseUrl, manifest) { return await applyCoreHotUpdate(baseUrl, manifest); },
    async clearCache() {
      GM_deleteValue(CORE_CACHE_KEY);
      GM_deleteValue(PLUGINS_KEY);
      return { ok: true };
    }
  };

  if (typeof GM_registerMenuCommand === "function") {
    GM_registerMenuCommand("打开插件市场", () => {
      pageWin.DFMPlatform && pageWin.DFMPlatform.openManager && pageWin.DFMPlatform.openManager("market");
    });
    GM_registerMenuCommand("检测已装功能与主程序更新", () => {
      if (!pageWin.DFMPlatform) return;
      pageWin.DFMPlatform.refreshMarketplace({ silent: false, forcePrompt: true });
      pageWin.DFMPlatform.probeCoreUpdate({ silent: false, forceShowPrompt: true });
    });
  }

  // Boot Core ONLY (if user hot-updated core to a newer version, prefer cached core!)
  const hotCore = GM_getValue(CORE_CACHE_KEY, null);
  if (hotCore && hotCore.coreJs && hotCore.version && hotCore.version !== BUILTIN_CORE_VERSION) {
    injectCss(hotCore.css || BUILTIN_CSS);
    execInPage(hotCore.coreJs, `core/hot-core@${hotCore.version}.js`);
  } else {
    injectCss(BUILTIN_CSS);
    (function (window) {
/**
 * SMT DFM ERP Modular Plugin Platform — Core Runtime (v1.1.0)
 * Architecture:
 * - Decoupled Core Platform vs Independent Marketplace Feature Plugins
 * - Plugin Marketplace hosted on GitHub Wiki (https://github.com/qpyfy/DFM/wiki)
 *   with automatic fallback to repo registry.json & jsDelivr mirror
 * - Users freely install / uninstall / enable / disable / independently update each plugin
 * - Core updates NEVER overwrite or force-install feature plugins; plugin updates NEVER touch core
 */
(function (global) {
  "use strict";

  const CORE_VERSION = "2.2.4";
  const SDK_VERSION = "1.0.0";
  const MAX_PINNED_SLOTS = 4;

  // Hand-crafted inline SVG icon library (zero Emoji policy!)
  const ICONS = {
    sun: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`,
    moon: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
    store: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"></path><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"></path><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"></path></svg>`,
    cube: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
    sliders: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>`,
    update: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"></path><polyline points="5 12 12 5 19 12"></polyline></svg>`,
    book: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
    close: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    ext: `<svg class="dfmp-ico dfmp-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"></path><polyline points="9 7 17 7 17 15"></polyline></svg>`,
    pin: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    pinFill: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    check: `<svg class="dfmp-ico dfmp-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    dotOn: `<svg class="dfmp-ico dfmp-ico-xs" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.5" fill="currentColor"></circle></svg>`,
    dotOff: `<svg class="dfmp-ico dfmp-ico-xs" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="1.8"></circle></svg>`,
    arrowLeft: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`,
    arrowRight: `<svg class="dfmp-ico dfmp-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`,
    layers: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,
    guide: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>`,
    code: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    defaultPlugin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
    search: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    moreH: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.4"></circle><circle cx="5" cy="12" r="1.4"></circle><circle cx="19" cy="12" r="1.4"></circle></svg>`,
    refresh: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>`,
    resetPos: `<svg class="dfmp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="15" y1="3" x2="15" y2="21"></line></svg>`,
    toastOk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"></circle><polyline points="8.5 12.5 11 15 16 9.5"></polyline></svg>`,
    toastWarn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"></circle><line x1="12" y1="7.5" x2="12" y2="13"></line><circle cx="12" cy="16.5" r="0.8" fill="currentColor"></circle></svg>`,
    toastInfo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"></circle><line x1="12" y1="11" x2="12" y2="16.5"></line><circle cx="12" cy="7.5" r="0.8" fill="currentColor"></circle></svg>`
  };

  // Built-in 3D Trophy Pedestal Material Presets (minimalist architectural white + black shadow by default!)
  const PEDESTAL_PRESETS = {
    "gallery-white": {
      topColor: "linear-gradient(180deg, #ffffff 0%, #f3f4f6 100%)",
      frontColor: "linear-gradient(180deg, #ffffff 0%, #f5f6f7 100%)",
      sideColor: "#e5e7eb",
      borderColor: "rgba(0, 0, 0, 0.12)",
      accentColor: "#111827",
      glowColor: "rgba(0, 0, 0, 0.08)",
      textColor: "#111827"
    },
    "gallery-dark": {
      topColor: "linear-gradient(180deg, #272c36 0%, #1c2028 100%)",
      frontColor: "linear-gradient(180deg, #20252f 0%, #161a22 100%)",
      sideColor: "#0e1116",
      borderColor: "rgba(255, 255, 255, 0.14)",
      accentColor: "#f8fafc",
      glowColor: "rgba(0, 0, 0, 0.45)",
      textColor: "#f8fafc"
    },
    alabaster: {
      topColor: "linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)",
      frontColor: "linear-gradient(180deg, #f8fafc 0%, #e5e7eb 100%)",
      sideColor: "#d1d5db",
      borderColor: "rgba(0, 0, 0, 0.12)",
      accentColor: "#1f2937",
      glowColor: "rgba(0, 0, 0, 0.08)",
      textColor: "#111827"
    },
    stone: {
      topColor: "linear-gradient(180deg, #f5f5f4 0%, #e7e5e4 100%)",
      frontColor: "linear-gradient(180deg, #e7e5e4 0%, #d6d3d1 100%)",
      sideColor: "#a8a29e",
      borderColor: "rgba(0, 0, 0, 0.14)",
      accentColor: "#1c1917",
      glowColor: "rgba(0, 0, 0, 0.10)",
      textColor: "#1c1917"
    },
    obsidian: {
      topColor: "linear-gradient(180deg, #262626 0%, #171717 100%)",
      frontColor: "linear-gradient(180deg, #171717 0%, #0a0a0a 100%)",
      sideColor: "#000000",
      borderColor: "rgba(255, 255, 255, 0.16)",
      accentColor: "#ffffff",
      glowColor: "rgba(0, 0, 0, 0.42)",
      textColor: "#fafafa"
    },
    titanium: {
      topColor: "linear-gradient(180deg, #e5e7eb 0%, #cbd5e1 100%)",
      frontColor: "linear-gradient(180deg, #9ca3af 0%, #6b7280 100%)",
      sideColor: "#4b5563",
      borderColor: "rgba(0, 0, 0, 0.18)",
      accentColor: "#111827",
      glowColor: "rgba(0, 0, 0, 0.14)",
      textColor: "#ffffff"
    }
  };

  function safeCssVal(v, fallback) {
    if (typeof v !== "string") return fallback;
    const s = v.trim();
    if (!s || /[;{}<>]|url\s*\(|expression\s*\(/i.test(s)) return fallback;
    return s;
  }

  function resolvePedestalConfig(rawCfg, theme) {
    const cfg = (rawCfg && typeof rawCfg === "object") ? rawCfg : {};
    const defaultPreset = theme === "dark" ? "gallery-dark" : "gallery-white";
    // Auto-adapt gallery-white <-> gallery-dark when switching glass themes unless custom preset chosen
    let presetName = defaultPreset;
    if (typeof cfg.preset === "string" && PEDESTAL_PRESETS[cfg.preset]) {
      if (cfg.preset === "gallery-white" && theme === "dark") presetName = "gallery-dark";
      else presetName = cfg.preset;
    }
    const base = PEDESTAL_PRESETS[presetName];
    const depth = Math.max(30, Math.min(76, Number(cfg.depth) || 48));
    const thickness = Math.max(28, Math.min(56, Number(cfg.thickness) || 38));
    const validPatterns = ["none", "grid", "stripes", "circuit", "bevel"];
    const pattern = validPatterns.includes(cfg.pattern) ? cfg.pattern : "bevel";
    return {
      preset: typeof cfg.preset === "string" ? cfg.preset : presetName,
      topColor: safeCssVal(cfg.topColor, base.topColor),
      frontColor: safeCssVal(cfg.frontColor, base.frontColor),
      sideColor: safeCssVal(cfg.sideColor, base.sideColor),
      borderColor: safeCssVal(cfg.borderColor, base.borderColor),
      accentColor: safeCssVal(cfg.accentColor, base.accentColor),
      glowColor: safeCssVal(cfg.glowColor, base.glowColor),
      textColor: safeCssVal(cfg.textColor, base.textColor),
      depth,
      thickness,
      plaqueText: typeof cfg.plaqueText === "string" ? cfg.plaqueText.trim().slice(0, 22) : "",
      pattern,
      renderPedestal: typeof cfg.renderPedestal === "function" ? cfg.renderPedestal : null
    };
  }

  function sanitizeSvgMarkup(rawSvg) {
    if (typeof rawSvg !== "string") return ICONS.defaultPlugin;
    const s = rawSvg.trim();
    if (!/^<svg[\s>]/i.test(s) || /<script|on\w+\s*=|javascript:/i.test(s)) {
      return ICONS.defaultPlugin;
    }
    return s;
  }

  function isPluginAssembly(mode, proc) {
    const m = String(mode || "").trim();
    const p = String(proc || "").trim().toUpperCase();
    if (["thtWeld", "manualWeld", "waveWeld", "plug", "tht", "dip", "manual"].includes(m)) return true;
    if (["THT", "DIP", "PLUG", "MANUAL"].includes(p)) return true;
    if (["smtWeld", "furnaceWeld", "smt"].includes(m) || p === "SMT") return false;
    return /插装|插件|波峰焊|手焊|THT|DIP/i.test(`${m} ${p}`);
  }
  const DEFAULT_CORE_UPDATE_BASE = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const DEFAULT_WIKI_PAGE_URL = "https://github.com/qpyfy/DFM/wiki";
  const DEFAULT_REGISTRY_SOURCES = [
    "https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md",
    "https://raw.githubusercontent.com/qpyfy/DFM/main/src/marketplace/registry.json",
    "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/marketplace/registry.json",
    "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/marketplace/registry.json"
  ];
  const STORAGE_PREFIX = "dfmp_v1_";
  const MM_TO_MIL = 1 / 0.0254;

  if (global.DFMPlatform && global.DFMPlatform.__initialized) {
    if (typeof global.DFMPlatform.__onReentry === "function") {
      global.DFMPlatform.__onReentry();
    }
    return;
  }

  function normalizeUpdateBaseUrl(raw) {
    let s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    const ghMatch = s.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/tree\/([^/]+)(?:\/(.*))?)?$/i);
    if (ghMatch) {
      const sub = (ghMatch[4] || "src").replace(/^\/+|\/+$/g, "");
      return `https://raw.githubusercontent.com/${ghMatch[1]}/${ghMatch[2]}/${ghMatch[3] || "main"}/${sub}`;
    }
    const giteaMatch = s.match(/^(https?:\/\/[^/]+)\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/src\/branch\/([^/]+)(?:\/(.*))?)?$/i);
    if (giteaMatch && !/github\.com|githubusercontent\.com|jsdelivr\.net/i.test(giteaMatch[1]) && !/\/raw\//i.test(s)) {
      const sub = (giteaMatch[5] || "src").replace(/^\/+|\/+$/g, "");
      return `${giteaMatch[1]}/${giteaMatch[2]}/${giteaMatch[3]}/raw/branch/${giteaMatch[4] || "main"}/${sub}`;
    }
    return s;
  }

  function normalizeRegistryUrl(raw) {
    let s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    // Convert https://github.com/owner/repo/wiki(/Page) -> raw wiki Registry.md
    const wikiMatch = s.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/wiki(?:\/([^/?#]+))?$/i);
    if (wikiMatch) {
      const page = wikiMatch[3] || "Registry";
      return `https://raw.githubusercontent.com/wiki/${wikiMatch[1]}/${wikiMatch[2]}/${page.endsWith(".md") ? page : page + ".md"}`;
    }
    // Convert Gitea repo URL -> raw registry.json
    const giteaRepo = s.match(/^(https?:\/\/[^/]+)\/([^/]+)\/([^/]+?)(?:\.git)?$/i);
    if (giteaRepo && !/github\.com|githubusercontent\.com|jsdelivr\.net/i.test(giteaRepo[1])) {
      return `${giteaRepo[1]}/${giteaRepo[2]}/${giteaRepo[3]}/raw/branch/main/src/marketplace/registry.json`;
    }
    return s;
  }

  function parseRegistryPayload(text) {
    const raw = String(text || "").trim();
    if (!raw) throw new Error("市场清单为空");
    // Support Wiki Markdown with embedded <!-- DFMP_REGISTRY_START --> ... <!-- DFMP_REGISTRY_END -->
    const markerMatch = raw.match(/<!--\s*DFMP_REGISTRY_START\s*-->([\s\S]*?)<!--\s*DFMP_REGISTRY_END\s*-->/);
    if (markerMatch) {
      let inner = markerMatch[1].trim();
      const fence = inner.match(/```(?:json)?\s*([\s\S]*?)```/i);
      if (fence) inner = fence[1].trim();
      return JSON.parse(inner);
    }
    // Support pure JSON file
    return JSON.parse(raw);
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

  /* =========================================================================
   * 1. Storage & Host Bridge Abstraction (Tampermonkey / Chrome Ext / Local)
   * ========================================================================= */
  function createFallbackHost() {
    return {
      mode: "standalone-page",
      modeLabel: "本地页模式",
      defaultCoreBaseUrl: DEFAULT_CORE_UPDATE_BASE,
      defaultRegistryUrl: DEFAULT_REGISTRY_SOURCES[0],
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
        const sep = url.includes("?") ? "&" : "?";
        const resp = await fetch(`${url}${sep}_ts=${Date.now()}`, { cache: "no-store" });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return await resp.text();
      },
      execPluginCode(code, label) {
        const fn = new Function("window", `${code}\n//# sourceURL=dfmp://${label}`);
        fn(global);
        return true;
      },
      getInstalledPlugins() {
        return this.storageGet("installed_plugins_v2", {});
      },
      saveInstalledPlugin(rec) {
        const map = this.getInstalledPlugins();
        map[rec.id] = rec;
        this.storageSet("installed_plugins_v2", map);
      },
      removeInstalledPlugin(id) {
        const map = this.getInstalledPlugins();
        delete map[id];
        this.storageSet("installed_plugins_v2", map);
      },
      async clearCache() {
        this.storageSet("installed_plugins_v2", {});
        return { ok: true };
      }
    };
  }

  let _fallbackHost = null;
  function getHost() {
    if (global.__DFM_PLATFORM_HOST__) return global.__DFM_PLATFORM_HOST__;
    if (!_fallbackHost) _fallbackHost = createFallbackHost();
    return _fallbackHost;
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
      this.cameraId = null;
      this.isTopView = true;
      this.is2DHint = null;
      this.lastCameraScale = 0.15;
      this.lastCursorMm = null;
      this.engineReady = false;
      this._busSubscribed = false;
      this._pendingSubs = [];
      this._canvasObserver = null;
      this._pollTimer = 0;

      this.captured = {
        webText: null,
        blobText: null,
        orderCode: ""
      };

      this._extractOrderFromUrl();
      this._installBusTrap();
      this._watchCanvas();
      this._watchErpModeDom();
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
      let internalBus = global._MSG_BUS_;
      try {
        const desc = Object.getOwnPropertyDescriptor(global, "_MSG_BUS_");
        if (!desc || desc.configurable) {
          const self = this;
          Object.defineProperty(global, "_MSG_BUS_", {
            configurable: true,
            enumerable: true,
            get() { return internalBus; },
            set(val) {
              internalBus = val;
              if (val && typeof val.rpcCall === "function") {
                setTimeout(() => self._attachBus(val), 0);
              }
            }
          });
        }
      } catch {}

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
        if (this._findCanvas()) this._checkReady();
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

    isErpDomIn3D() {
      try {
        // JLC ERP smt-dfm-view.js applies `canvas-mode-3D` / `canvas-mode-2D` on canvas container
        if (document.querySelector('[class*="canvas-mode-3D"]')) return true;
        if (document.querySelector('[class*="canvas-mode-2D"], [class*="canvas-mode-gerber"], [class*="canvas-mode-simple"]')) {
          return false;
        }
        const root = document.getElementById("dfm-platform-root");
        const btn3d = document.querySelector('[class*="mode-3d"]');
        if (btn3d && (!root || !root.contains(btn3d))) {
          const cls = String(btn3d.className || "") + " " + String(btn3d.parentElement?.className || "");
          if (/active|selected|checked/i.test(cls)) return true;
        }
      } catch {}
      return false;
    }

    _watchErpModeDom() {
      const matchModeBtn = (target, pattern) => {
        if (!target || typeof target.closest !== "function") return false;
        const root = document.getElementById("dfm-platform-root");
        if (root && root.contains(target)) return false;
        return Boolean(target.closest(pattern));
      };
      const onDocClick = (e) => {
        if (matchModeBtn(e.target, '[class*="mode-3d"], [title^="3D("], [title^="3D ("]')) {
          if (this.is2DHint !== false) {
            this.is2DHint = false;
            this.emitter.emit("camera:mode", { is2D: false, isTopView: this.isTopView, source: "dom" });
          }
        } else if (matchModeBtn(e.target, '[class*="mode-2d"], [class*="mode-simple"], [class*="mode-gerber"], [title^="2D("], [title^="2D ("]')) {
          if (this.is2DHint !== true) {
            this.is2DHint = true;
            this.emitter.emit("camera:mode", { is2D: true, isTopView: this.isTopView, source: "dom" });
          }
        }
      };
      const onDocKey = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) return;
        // ERP native mode hotkeys: 3 -> 3D, 2/4/5 -> 2D/Simple/Gerber
        if (e.key === "3") {
          setTimeout(() => {
            if (this.isErpDomIn3D() && this.is2DHint !== false) {
              this.is2DHint = false;
              this.emitter.emit("camera:mode", { is2D: false, isTopView: this.isTopView, source: "key" });
            }
          }, 30);
        } else if (e.key === "2" || e.key === "4" || e.key === "5") {
          setTimeout(() => {
            if (!this.isErpDomIn3D() && this.is2DHint !== true) {
              this.is2DHint = true;
              this.emitter.emit("camera:mode", { is2D: true, isTopView: this.isTopView, source: "key" });
            }
          }, 50);
        }
      };
      document.addEventListener("click", onDocClick, true);
      window.addEventListener("keydown", onDocKey, true);
    }

    async resolveCameraId() {
      if (this.cameraId) return this.cameraId;
      // Never spam /engine/camera/getBBox in 3D mode (smt-gl-engine throws uncaught !camera.is2D())
      if (this.is2DHint === false || this.isErpDomIn3D()) {
        this.cameraId = /render_preview/i.test(location.href) ? "main_cam" : "default";
        return this.cameraId;
      }
      const candidates = /render_preview/i.test(location.href)
        ? ["main_cam", "default"]
        : ["default", "main_cam"];
      for (const id of candidates) {
        try {
          const bb = await this.rpc("/engine/camera/getBBox", id, 240);
          if (bb && Number.isFinite(bb.minX)) {
            this.cameraId = id;
            this.is2DHint = true;
            return id;
          }
        } catch (err) {
          const msg = String(err && err.message ? err.message : err);
          if (msg.includes("is2D")) {
            this.cameraId = id;
            this.is2DHint = false;
            return id;
          }
        }
      }
      this.cameraId = "default";
      return this.cameraId;
    }

    async get2DCameraBBox(opts) {
      const forceProbe = Boolean(opts && opts.forceProbe);
      // Zero-RPC fast-path when in 3D view: prevents 60fps uncaught !camera.is2D() storms in ERP engine!
      if (!forceProbe && (this.is2DHint === false || this.isErpDomIn3D())) {
        this.is2DHint = false;
        return null;
      }
      const camId = await this.resolveCameraId();
      if (!forceProbe && (this.is2DHint === false || this.isErpDomIn3D())) {
        return null;
      }
      try {
        const bb = await this.rpc("/engine/camera/getBBox", camId, 280);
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

    _findNativeErp2DButton() {
      // Match JLC ERP smt-dfm-view.js native 2D switcher button (className: "mode-2d", title: "2D ( 2 )" or "2D(2)")
      const root = document.getElementById("dfm-platform-root");
      const selectors = [
        '[class*="mode-2d"]',
        '[title="2D ( 2 )"]',
        '[title^="2D("]',
        '[title^="2D ("]',
        '#btn-mode-2d'
      ];
      for (const sel of selectors) {
        const els = document.querySelectorAll(sel);
        for (const el of els) {
          if (root && root.contains(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) return el;
        }
      }
      return null;
    }

    async ensure2DMode() {
      if (this.is2DHint !== false && !this.isErpDomIn3D()) {
        const existing = await this.get2DCameraBBox({ forceProbe: true });
        if (existing) return { switched: false, bbox: existing };
      }

      // 1. Always prefer clicking ERP's native 2D button so ERP's React cameraType & 2D/3D tabs stay 100% in sync!
      const native2DBtn = this._findNativeErp2DButton();
      if (native2DBtn) {
        try {
          native2DBtn.click();
          for (let attempt = 0; attempt < 6; attempt++) {
            await new Promise((r) => setTimeout(r, 80));
            const syncedBb = await this.get2DCameraBBox({ forceProbe: true });
            if (syncedBb) return { switched: true, bbox: syncedBb };
          }
        } catch {}
      }

      // 2. Fallback: switch directly via engine RPC only if native ERP button wasn't available
      const camId = await this.resolveCameraId();
      await this.rpc("/engine/camera/set2DType", [camId, this.isTopView], 1000).catch(() => {});
      await this.rpc("/engine/camera/setNeedRender", [camId, true], 800).catch(() => {});
      await new Promise((r) => setTimeout(r, 90));
      let bb = await this.get2DCameraBBox({ forceProbe: true });

      if (!bb) {
        for (const altId of ["default", "main_cam", "main"]) {
          if (altId === camId) continue;
          await this.rpc("/engine/camera/set2DType", [altId, this.isTopView], 600).catch(() => {});
          await this.rpc("/engine/camera/setNeedRender", [altId, true], 500).catch(() => {});
          await new Promise((r) => setTimeout(r, 60));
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

    _extractErpReactAllIds() {
      try {
        const roots = [
          document.getElementById("root"),
          document.getElementById("app"),
          document.querySelector('[class*="dfm_table"]'),
          document.getElementById("smt-engine-canvas")?.parentElement,
          document.body
        ].filter(Boolean);
        const visited = new Set();
        const queue = [];
        for (const el of roots) {
          const fk = Object.keys(el).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
          if (fk && el[fk]) queue.push(el[fk]);
        }
        let steps = 0;
        while (queue.length > 0 && steps < 600) {
          steps++;
          const node = queue.shift();
          if (!node || visited.has(node)) continue;
          visited.add(node);
          const ctxVal = node.memoizedProps && node.memoizedProps.value;
          if (ctxVal && typeof ctxVal === "object" && Array.isArray(ctxVal.allIdsData) && ctxVal.allIdsData.length > 0) {
            return ctxVal.allIdsData;
          }
          const st = node.memoizedState;
          if (st && st.memoizedState && typeof st.memoizedState === "object" && Array.isArray(st.memoizedState.allIdsData)) {
            return st.memoizedState.allIdsData;
          }
          if (node.child) queue.push(node.child);
          if (node.sibling) queue.push(node.sibling);
          if (node.return && !visited.has(node.return)) queue.push(node.return);
        }
      } catch {}
      return null;
    }

    getComponents() {
      // 1. ERP React Context allIdsData (exact ground truth on JLC ERP!)
      const erpAll = this._extractErpReactAllIds();
      if (Array.isArray(erpAll) && erpAll.length > 0) {
        return erpAll.map((c) => ({
          uniqueId: String(c.UniqueID || c.uniqueId || ""),
          designator: String(c.Designator || ""),
          code: String(c.LCSC_Component_Code || c.Component_Code || ""),
          footprint: String(c.LCSC_Package || c.Customer_Footprint_Name || ""),
          layer: String(c.Layer || "T"),
          assemblyMode: String(c.Assembly_Mode || c.Assembly_Process || ""),
          mount: c.Mount !== false,
          isPlugin: isPluginAssembly(c.Assembly_Mode, c.Assembly_Process)
        })).filter((c) => c.uniqueId);
      }

      // 2. Fallback: parse captured /engine/loadData COMPONENT records + cross-match BOM DOM rows
      const pluginDesSet = new Set();
      try {
        const rows = document.querySelectorAll('[class*="dfm_table_body"] tr, #dfm-tbody tr, table tr');
        for (const tr of rows) {
          const text = tr.textContent || "";
          if (/THT|波峰焊|插装|插件|手焊|DIP/i.test(text)) {
            const cells = tr.querySelectorAll("td");
            for (const td of cells) {
              const t = (td.textContent || "").trim();
              if (/^[A-Za-z]{1,4}\d+[A-Za-z0-9_-]*$/.test(t) && !/^C\d{4,}$/i.test(t)) {
                pluginDesSet.add(t);
              }
            }
          }
        }
      } catch {}

      const out = [];
      if (typeof this.captured.webText === "string" && this.captured.webText.includes('"COMPONENT"')) {
        const lines = this.captured.webText.split(/\r?\n/);
        for (const line of lines) {
          if (!line.startsWith('["COMPONENT"')) continue;
          try {
            const arr = JSON.parse(line);
            const uid = String(arr[1] || "");
            const meta = (arr[7] && typeof arr[7] === "object") ? arr[7] : {};
            const des = String(meta.Designator || "");
            if (!uid) continue;
            out.push({
              uniqueId: uid,
              designator: des,
              code: String(meta.Code || ""),
              footprint: String(meta.Footprint || ""),
              layer: arr[3] === 10 ? "B" : "T",
              assemblyMode: pluginDesSet.has(des) ? "thtWeld" : "smtWeld",
              mount: true,
              isPlugin: pluginDesSet.has(des)
            });
          } catch {}
        }
      }
      return out;
    }

    async setModelsVisible(uniqueIds, visible) {
      if (!Array.isArray(uniqueIds) || uniqueIds.length === 0) return 0;
      const flag = Boolean(visible);
      let ok = 0;
      const BATCH = 40;
      for (let i = 0; i < uniqueIds.length; i += BATCH) {
        const chunk = uniqueIds.slice(i, i + BATCH);
        await Promise.all(
          chunk.map((uid) =>
            this.rpc("/engine/model/setVisible", [uid, flag], 800)
              .then(() => { ok++; })
              .catch(() => {})
          )
        );
      }
      await this.requestRender();
      return ok;
    }
  }

  /* =========================================================================
   * 4. Platform Core Shell & Decoupled GitHub Wiki Plugin Marketplace
   * ========================================================================= */
  class DFMPlatformRuntime {
    constructor() {
      this.version = CORE_VERSION;
      this.SDK_VERSION = SDK_VERSION;
      this.mmToMil = MM_TO_MIL;
      this.bus = new MiniEmitter();
      this.bridge = new ERPBridge(this.bus);

      // Runtime mounted modules: id -> { def, enabled, instance, btnEl, badgeEl, disposers }
      this.modules = new Map();
      // Installed plugin records (independent of core): id -> { id, version, name, shortName, entryUrl, code, enabled, installedAt }
      this.installedStore = {};
      // Marketplace catalog fetched from GitHub Wiki Registry.md
      this.marketRegistry = null;
      this.marketSourceUsed = "";
      this.marketLoading = false;
      this.marketError = "";
      this.marketSearch = "";
      this.marketCategory = "全部";
      this.activeTab = "market";
      this.selectedDetailPluginId = null;

      // Independent update states (Core vs Individual Installed Plugins!)
      this.pendingCoreUpdate = null;      // { localVersion, remoteVersion, changelog, updatedAt, resolvedBaseUrl, manifest }
      this.pendingPluginUpdates = [];     // [{ id, name, from, to, changelog, pluginMeta }]
      this._coreUpdateNeedsReload = false;
      this._coreUpdatedVersion = "";

      this.rootEl = null;
      this.dockEl = null;
      this.dockModulesEl = null;
      this.statusDotEl = null;
      this.updateDotEl = null;
      this.popoverEl = null;
      this.hoverPanelEl = null;
      this.cmdEl = null;
      this.sideSlotEl = null;
      this.activeSidePanelId = null;
      this.activeSideOnClose = null;
      this.updateCardEl = null;
      this.toastEl = null;
      this.modalEl = null;
      this.mgrMenuEl = null;
      this.toastTimer = 0;
      this._dockCollapsed = Boolean(storageGet("dock_collapsed", false));
      this._glassTheme = storageGet("glass_theme", "light") === "dark" ? "dark" : "light";
      this._pinnedIds = storageGet("pinned_modules", null); // null => auto-pin first 4
      this._autoCheckScheduled = false;
      this._uiReady = false;
      this.__initialized = true;

      this._initUIWhenDomReady();
      this._bindGlobalShortcuts();
    }

    _initUIWhenDomReady() {
      const isDfmUrl = /dfm|render_preview/i.test(location.href);
      const mount = () => {
        if (this._uiReady) return;
        if (!document.body) return;
        if (!isDfmUrl && !this.bridge.engineReady && !document.getElementById("smt-engine-canvas") && !global._MSG_BUS_) {
          return;
        }
        this._uiReady = true;
        this._ensureStyles();
        this._createShellDom();
        this._bootInstalledPlugins();
        this._mountAllRegisteredModules();
        this._updateEngineDot();
        this._scheduleAutoChecks();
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

    async _bootInstalledPlugins() {
      const host = getHost();
      try {
        const stored = typeof host.getInstalledPlugins === "function"
          ? await Promise.resolve(host.getInstalledPlugins())
          : storageGet("installed_plugins_v2", {});
        this.installedStore = (stored && typeof stored === "object") ? { ...stored } : {};
      } catch {
        this.installedStore = {};
      }

      if (Object.keys(this.installedStore).length > 0) {
        storageSet("default_plugins_seeded_v1", true);
      } else if (!storageGet("default_plugins_seeded_v1", false)) {
        // First-time install: seed defaultInstalled plugins immediately if offline bank is present
        await this._seedDefaultPluginsFromOfflineBank();
      }

      // Execute each user-installed plugin independently
      for (const rec of Object.values(this.installedStore)) {
        if (!rec || !rec.id || !rec.code) continue;
        if (this.modules.has(rec.id)) continue;
        try {
          await this._execPluginCode(rec.code, `installed/${rec.id}@${rec.version || "1.0.0"}.js`);
        } catch (err) {
          console.error(`[DFMP] 启动已安装插件失败 (${rec.id}):`, err);
        }
      }
      this._syncInstalledAndMarketUI();
    }

    async _seedDefaultPluginsFromOfflineBank() {
      const reg = global.__DFM_OFFLINE_REGISTRY__;
      const bank = global.__DFM_OFFLINE_PLUGIN_BANK__;
      if (!reg || !Array.isArray(reg.plugins) || !bank) return false;
      const defaults = reg.plugins.filter((p) => p && p.id && p.defaultInstalled === true && bank[p.id]);
      if (defaults.length === 0) return false;
      const host = getHost();
      for (const pm of defaults) {
        const rec = {
          id: String(pm.id),
          name: pm.name || pm.id,
          shortName: pm.shortName || pm.name || pm.id,
          version: pm.version || "1.0.0",
          category: pm.category || "",
          description: pm.description || "",
          entryUrl: pm.entryUrl || "",
          wikiDocUrl: pm.wikiDocUrl || "",
          enabled: true,
          code: bank[pm.id],
          installedAt: new Date().toISOString()
        };
        this.installedStore[rec.id] = rec;
        if (typeof host.saveInstalledPlugin === "function") {
          await Promise.resolve(host.saveInstalledPlugin(rec));
        } else {
          storageSet("installed_plugins_v2", this.installedStore);
        }
      }
      storageSet("default_plugins_seeded_v1", true);
      return true;
    }

    async _maybeSeedDefaultPluginsFromMarket() {
      if (storageGet("default_plugins_seeded_v1", false)) return;
      if (Object.keys(this.installedStore).length > 0) {
        storageSet("default_plugins_seeded_v1", true);
        return;
      }
      const catalog = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins))
        ? this.marketRegistry.plugins
        : [];
      const defaults = catalog.filter((p) => p && p.id && p.defaultInstalled === true);
      if (defaults.length === 0) return;
      storageSet("default_plugins_seeded_v1", true);
      const installedNames = [];
      for (const pm of defaults) {
        const res = await this.installOrUpdatePlugin(pm, { isUpdate: false, silent: true });
        if (res && res.ok) installedNames.push(pm.name || pm.id);
      }
      if (installedNames.length > 0) {
        this.toast(`已默认安装「${installedNames.join("、")}」（可在插件市场自由卸载）`, 3600, "ok");
      }
    }

    async _execPluginCode(code, label) {
      const host = getHost();
      if (typeof host.execPluginCode === "function") {
        return await Promise.resolve(host.execPluginCode(code, label));
      }
      const fn = new Function("window", `${code}\n//# sourceURL=dfmp://${label}`);
      fn(global);
      return true;
    }

    _createShellDom() {
      let root = document.getElementById("dfm-platform-root");
      if (!root) {
        root = document.createElement("div");
        root.id = "dfm-platform-root";
        document.body.appendChild(root);
      }
      this.rootEl = root;
      root.classList.toggle("theme-dark", this._glassTheme === "dark");

      // Low-profile adaptive icon-first floating dock (default: vertical right-edge translucent rail)
      const dock = document.createElement("div");
      dock.className = "dfmp-dock vertical";
      dock.innerHTML = `
        <div class="dfmp-dock-handle" id="dfmp-dock-handle" title="单击折叠/展开 · 按住拖动位置（靠左右边自动贴边竖排）">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="3"></rect>
            <rect x="9" y="9" width="6" height="6" rx="1"></rect>
          </svg>
          <span class="dfmp-status-dot" id="dfmp-status-dot"></span>
        </div>
        <span class="dfmp-dock-sep" id="dfmp-dock-sep-left"></span>
        <div class="dfmp-dock-modules" id="dfmp-dock-modules"></div>
        <span class="dfmp-dock-sep" id="dfmp-dock-sep-right"></span>
        <div class="dfmp-dock-extra">
          <button class="dfmp-icon-btn" id="dfmp-btn-more" data-tip="全部工具 & 快捷命令 (Alt+K)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="1.5"></circle>
              <circle cx="12" cy="5" r="1.5"></circle>
              <circle cx="12" cy="19" r="1.5"></circle>
            </svg>
          </button>
          <button class="dfmp-icon-btn" id="dfmp-btn-manager" data-tip="插件市场 (按需安装/升级)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
              <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
              <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
              <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
            </svg>
            <span class="dfmp-update-dot" id="dfmp-update-dot"></span>
          </button>
        </div>
      `;
      root.appendChild(dock);
      this.dockEl = dock;
      this.dockModulesEl = dock.querySelector("#dfmp-dock-modules");
      this.statusDotEl = dock.querySelector("#dfmp-status-dot");
      this.updateDotEl = dock.querySelector("#dfmp-update-dot");

      this._restoreDockLayout();
      this._makeDraggable(dock, dock.querySelector("#dfmp-dock-handle"));

      // Overflow Tool Popover (cleanly houses 5~20+ plugins without widening dock)
      const popover = document.createElement("div");
      popover.className = "dfmp-popover";
      popover.innerHTML = `
        <div class="dfmp-pop-head">
          <span>已安装工具</span>
          <button class="dfmp-pop-link" id="dfmp-pop-cmd" title="打开命令面板">Alt+K 搜功能</button>
        </div>
        <div class="dfmp-pop-body" id="dfmp-pop-body"></div>
        <div class="dfmp-pop-foot">
          <button class="dfmp-pop-link" id="dfmp-pop-theme">${this._glassTheme === "dark" ? `${ICONS.sun}<span>切换浅色玻璃</span>` : `${ICONS.moon}<span>切换深色玻璃</span>`}</button>
          <button class="dfmp-pop-link" id="dfmp-pop-market"><span>插件市场</span>${ICONS.ext}</button>
        </div>
      `;
      root.appendChild(popover);
      this.popoverEl = popover;

      dock.querySelector("#dfmp-btn-more").addEventListener("click", (e) => {
        e.stopPropagation();
        this._togglePopover();
      });
      popover.querySelector("#dfmp-pop-cmd").addEventListener("click", () => {
        this._closePopover();
        this.openCommandPalette();
      });
      popover.querySelector("#dfmp-pop-theme").addEventListener("click", () => {
        this.toggleGlassTheme();
      });
      popover.querySelector("#dfmp-pop-market").addEventListener("click", () => {
        this._closePopover();
        this.openManager("market");
      });
      document.addEventListener("pointerdown", (e) => {
        if (this.popoverEl && this.popoverEl.classList.contains("open")) {
          if (!this.popoverEl.contains(e.target) && !this.dockEl.contains(e.target)) {
            this._closePopover();
          }
        }
      });

      // Quick Command Palette (Alt + K)
      const cmdBackdrop = document.createElement("div");
      cmdBackdrop.className = "dfmp-cmd-backdrop";
      cmdBackdrop.innerHTML = `
        <div class="dfmp-cmd-box">
          <div class="dfmp-cmd-input-wrap">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--dfmp-ink-2);flex:0 0 auto;">
              <circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" class="dfmp-cmd-input" id="dfmp-cmd-input" placeholder="输入功能名称或命令（如 测距 / 市场 / 主题）..." />
          </div>
          <div class="dfmp-cmd-list" id="dfmp-cmd-list"></div>
          <div class="dfmp-cmd-foot">
            <span>↑↓ 选择 · Enter 执行 · Esc 关闭</span>
            <span>快捷键 Alt+K</span>
          </div>
        </div>
      `;
      root.appendChild(cmdBackdrop);
      this.cmdEl = cmdBackdrop;
      this._bindCommandPalette(cmdBackdrop);

      // Unified Exclusive Side Panel Slot (ready for future DFM / Probe / Stencil / CAM modules!)
      const sideSlot = document.createElement("aside");
      sideSlot.className = "dfmp-side-slot";
      sideSlot.innerHTML = `
        <div class="dfmp-side-head">
          <div class="dfmp-side-title">
            <span id="dfmp-side-title-text">工具面板</span>
            <span class="dfmp-tag" id="dfmp-side-badge" style="display:none;"></span>
          </div>
          <button class="dfmp-close-btn" id="dfmp-side-close" title="关闭面板">${ICONS.close}</button>
        </div>
        <div class="dfmp-side-body" id="dfmp-side-body"></div>
      `;
      root.appendChild(sideSlot);
      this.sideSlotEl = sideSlot;
      sideSlot.querySelector("#dfmp-side-close").addEventListener("click", () => this.closeSidePanel());

      // Toast
      const toast = document.createElement("div");
      toast.className = "dfmp-toast";
      root.appendChild(toast);
      this.toastEl = toast;

      // Bottom-Right Non-Blocking Update Confirmation Card (distinguishes Plugin Updates vs Core Updates!)
      const updateCard = document.createElement("div");
      updateCard.className = "dfmp-update-card";
      updateCard.innerHTML = `
        <div class="dfmp-uc-head">
          <div class="dfmp-uc-title">
            ${ICONS.update}
            <span id="dfmp-uc-heading">发现功能插件新版本</span>
            <span class="dfmp-uc-ver" id="dfmp-uc-ver"></span>
          </div>
          <button class="dfmp-close-btn" id="dfmp-uc-close" title="稍后再说">${ICONS.close}</button>
        </div>
        <div class="dfmp-uc-changelog" id="dfmp-uc-changelog"></div>
        <div class="dfmp-uc-actions">
          <button class="dfmp-uc-link-btn" id="dfmp-uc-ignore" title="此版本不再主动弹窗提醒">忽略此次</button>
          <button class="dfmp-btn" id="dfmp-uc-open-market" style="height:28px;font-size:12px;">查看详情</button>
          <button class="dfmp-btn primary" id="dfmp-uc-apply" style="height:28px;font-size:12px;">立即更新</button>
        </div>
      `;
      root.appendChild(updateCard);
      this.updateCardEl = updateCard;

      updateCard.querySelector("#dfmp-uc-close").addEventListener("click", () => {
        updateCard.classList.remove("open");
      });
      updateCard.querySelector("#dfmp-uc-open-market").addEventListener("click", () => {
        updateCard.classList.remove("open");
        this.openManager(this.pendingPluginUpdates.length > 0 ? "installed" : "settings");
      });
      updateCard.querySelector("#dfmp-uc-ignore").addEventListener("click", () => {
        const sig = this._getUpdateSignature();
        if (sig) storageSet("ignored_update_sig", sig);
        updateCard.classList.remove("open");
        this.toast("已忽略本次提醒（有更新的版本发布时会再次提醒）");
      });
      updateCard.querySelector("#dfmp-uc-apply").addEventListener("click", async () => {
        await this._applyPromptUpdates();
      });

      // Ultra-Low-Entropy Compact Marketplace Modal (First Screen = ONLY Showcase Wall; Secondary Info -> Secondary Menu!)
      const backdrop = document.createElement("div");
      backdrop.className = "dfmp-modal-backdrop";
      backdrop.innerHTML = `
        <div class="dfmp-modal dfmp-market-modal" role="dialog" aria-label="SMT DFM 插件市场">
          <div class="dfmp-modal-head">
            <div class="dfmp-modal-title">
              <span>插件市场</span>
              <div class="dfmp-seg-nav">
                <button class="dfmp-seg-btn active" data-tab="market">
                  <span>展墙</span>
                  <span class="dfmp-seg-cnt" id="dfmp-tab-cnt-market">0</span>
                </button>
                <button class="dfmp-seg-btn" data-tab="installed">
                  <span>已装</span>
                  <span class="dfmp-seg-cnt" id="dfmp-tab-cnt-installed">0</span>
                </button>
              </div>
            </div>
            <div class="dfmp-head-actions">
              <button class="dfmp-head-ico-btn" id="dfmp-btn-toggle-search" title="搜索与分类筛选">${ICONS.search}</button>
              <button class="dfmp-head-ico-btn" id="dfmp-btn-mgr-menu" title="更多操作与设置">
                ${ICONS.moreH}
                <span class="dfmp-update-dot" id="dfmp-tab-cnt-core" style="top:3px;right:3px;"></span>
              </button>
              <button class="dfmp-head-ico-btn" id="dfmp-mgr-close" title="关闭">${ICONS.close}</button>
            </div>
          </div>

          <div class="dfmp-modal-body" style="padding:12px 14px;">
            <!-- Tab 1: Pure First-Screen 3D Trophy Showcase Wall + Dedicated Detail Page -->
            <div class="dfmp-tab-pane active" id="dfmp-pane-market">
              <div id="dfmp-market-wall-view" style="display:flex;flex-direction:column;gap:8px;">
                <div class="dfmp-search-drawer" id="dfmp-search-drawer">
                  <input type="text" class="dfmp-input" id="dfmp-market-search" placeholder="搜索插件名称、标签或功能..." />
                  <div class="dfmp-cat-pills" id="dfmp-cat-pills"></div>
                </div>
                <div class="dfmp-trophy-wall">
                  <div class="dfmp-trophy-grid" id="dfmp-market-list"></div>
                </div>
              </div>
              <div class="dfmp-detail-view" id="dfmp-market-detail-view"></div>
            </div>

            <!-- Tab 2: Installed Plugins -->
            <div class="dfmp-tab-pane" id="dfmp-pane-installed">
              <div class="dfmp-mgr-update-banner" id="dfmp-installed-update-banner">
                <span id="dfmp-installed-update-text">有已安装的功能可单独升级</span>
                <button class="dfmp-btn warn" id="dfmp-btn-update-all-plugins" style="height:26px;font-size:11.5px;">全部单独升级</button>
              </div>
              <div class="dfmp-section-title">
                <span>已安装功能</span>
                <span style="font-weight:400;color:var(--dfmp-ink-2);" id="dfmp-mgr-engine-state">等待 3D 引擎...</span>
              </div>
              <div class="dfmp-module-list" id="dfmp-installed-list"></div>
            </div>

            <!-- Secondary View: Core & Marketplace Source Settings (opened from Secondary Menu!) -->
            <div class="dfmp-tab-pane" id="dfmp-pane-settings">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
                <button class="dfmp-btn" id="dfmp-settings-back" style="height:26px;font-size:11.5px;">${ICONS.arrowLeft}<span>返回展墙</span></button>
                <span class="dfmp-tag" id="dfmp-mgr-mode">Core v${CORE_VERSION}</span>
              </div>

              <div class="dfmp-mgr-update-banner" id="dfmp-core-update-banner">
                <span id="dfmp-core-update-text">主插件平台发现新版本</span>
                <button class="dfmp-btn primary" id="dfmp-btn-apply-core" style="height:26px;font-size:11.5px;">更新主插件</button>
              </div>

              <div>
                <div class="dfmp-section-title">
                  <span>GitHub Wiki 插件市场源</span>
                  <span style="font-weight:400;color:var(--dfmp-ink-2);">功能按需下载、单独升级</span>
                </div>
                <div class="dfmp-update-box">
                  <div class="dfmp-input-row">
                    <input type="text" class="dfmp-input" id="dfmp-inp-registry-url" placeholder="${DEFAULT_REGISTRY_SOURCES[0]}" />
                    <button class="dfmp-btn primary" id="dfmp-btn-save-registry">保存并刷新</button>
                  </div>
                  <div class="dfmp-update-msg" id="dfmp-registry-msg">默认读取 GitHub Wiki Registry，失败时自动降级仓库清单</div>
                </div>
              </div>

              <div>
                <div class="dfmp-section-title">
                  <span>主插件核心更新源</span>
                  <span style="font-weight:400;color:var(--dfmp-ink-2);">Core v${CORE_VERSION}</span>
                </div>
                <div class="dfmp-update-box">
                  <div class="dfmp-input-row">
                    <input type="text" class="dfmp-input" id="dfmp-inp-core-url" placeholder="${DEFAULT_CORE_UPDATE_BASE}" />
                    <button class="dfmp-btn" id="dfmp-btn-probe-core">检测主插件更新</button>
                  </div>
                  <div style="display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
                    <div class="dfmp-update-msg" id="dfmp-core-msg">主插件升级不影响已选功能</div>
                    <div style="display:flex;gap:6px;">
                      <button class="dfmp-btn" id="dfmp-btn-restore-defaults" style="height:26px;font-size:11.5px;">恢复默认源</button>
                      <button class="dfmp-btn danger-outline" id="dfmp-btn-clear-cache" style="height:26px;font-size:11.5px;">清空缓存</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      root.appendChild(backdrop);
      this.modalEl = backdrop;

      // Secondary Menu mounted directly on root (position:fixed so never clipped by compact modal!)
      const mgrMenu = document.createElement("div");
      mgrMenu.className = "dfmp-mgr-menu";
      mgrMenu.id = "dfmp-mgr-menu";
      mgrMenu.innerHTML = `
        <button class="dfmp-menu-item" id="dfmp-btn-refresh-market">
          <span class="dfmp-menu-item-l">${ICONS.refresh}<span>刷新市场目录</span></span>
        </button>
        <button class="dfmp-menu-item" id="dfmp-menu-theme">
          <span class="dfmp-menu-item-l">${this._glassTheme === "dark" ? ICONS.sun : ICONS.moon}<span>${this._glassTheme === "dark" ? "切换浅色风格" : "切换深色风格"}</span></span>
        </button>
        <button class="dfmp-menu-item" id="dfmp-menu-settings">
          <span class="dfmp-menu-item-l">${ICONS.sliders}<span>更新源与主程序设置</span></span>
        </button>
        <button class="dfmp-menu-item" id="dfmp-btn-reset-pos">
          <span class="dfmp-menu-item-l">${ICONS.resetPos}<span>重置悬浮条位置</span></span>
        </button>
        <div class="dfmp-menu-sep"></div>
        <a class="dfmp-menu-item" href="${DEFAULT_WIKI_PAGE_URL}/Registry" target="_blank" rel="noopener noreferrer">
          <span class="dfmp-menu-item-l">${ICONS.book}<span>GitHub Wiki 展示墙</span></span>
          ${ICONS.ext}
        </a>
        <div class="dfmp-menu-sep"></div>
        <div class="dfmp-menu-meta" id="dfmp-mgr-foot-info">Core v${CORE_VERSION}</div>
        <div class="dfmp-menu-meta" id="dfmp-market-status" style="padding-top:0;">就绪</div>
      `;
      root.appendChild(mgrMenu);
      this.mgrMenuEl = mgrMenu;

      // Floating Hover Detail Panel for Trophy Showcase slots
      const hoverPanel = document.createElement("div");
      hoverPanel.className = "dfmp-hover-panel";
      root.appendChild(hoverPanel);
      this.hoverPanelEl = hoverPanel;

      this._bindModalEvents(dock, backdrop);
    }

    _bindModalEvents(dock, backdrop) {
      dock.querySelector("#dfmp-btn-manager").addEventListener("click", () => this.openManager());
      backdrop.querySelector("#dfmp-mgr-close").addEventListener("click", () => this.closeManager());
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) this.closeManager();
      });

      // Segmented top tabs
      for (const btn of backdrop.querySelectorAll(".dfmp-seg-btn")) {
        btn.addEventListener("click", () => {
          if (btn.dataset.tab === "market") this.selectedDetailPluginId = null;
          this._switchTab(btn.dataset.tab);
        });
      }

      // Collapsible search drawer toggle
      const searchDrawer = backdrop.querySelector("#dfmp-search-drawer");
      const btnToggleSearch = backdrop.querySelector("#dfmp-btn-toggle-search");
      const searchInp = backdrop.querySelector("#dfmp-market-search");
      btnToggleSearch.addEventListener("click", () => {
        if (this.activeTab !== "market" || this.selectedDetailPluginId) {
          this.selectedDetailPluginId = null;
          this._switchTab("market");
          this._renderMarketList();
        }
        const open = searchDrawer.classList.toggle("open");
        btnToggleSearch.classList.toggle("active", open);
        if (open) setTimeout(() => searchInp.focus(), 20);
        else {
          searchInp.value = "";
          this.marketSearch = "";
          this.marketCategory = "全部";
          this._renderMarketCategories();
          this._renderMarketList();
        }
      });

      // Secondary menu dropdown (fixed-positioned on root, never clipped by modal!)
      const mgrMenu = this.mgrMenuEl;
      const btnMgrMenu = backdrop.querySelector("#dfmp-btn-mgr-menu");
      this._closeMgrMenu = () => {
        if (mgrMenu) mgrMenu.classList.remove("open");
        if (btnMgrMenu) btnMgrMenu.classList.remove("active");
      };
      btnMgrMenu.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !mgrMenu.classList.contains("open");
        if (willOpen) {
          const r = btnMgrMenu.getBoundingClientRect();
          const menuW = 204;
          const left = Math.max(8, Math.min(window.innerWidth - menuW - 8, r.right - menuW));
          const top = Math.max(8, Math.min(window.innerHeight - 220, r.bottom + 6));
          mgrMenu.style.left = `${Math.round(left)}px`;
          mgrMenu.style.top = `${Math.round(top)}px`;
          mgrMenu.classList.add("open");
          btnMgrMenu.classList.add("active");
        } else {
          this._closeMgrMenu();
        }
      });
      document.addEventListener("pointerdown", (e) => {
        if (mgrMenu && mgrMenu.classList.contains("open")) {
          if (!mgrMenu.contains(e.target) && !btnMgrMenu.contains(e.target)) {
            this._closeMgrMenu();
          }
        }
      });

      mgrMenu.querySelector("#dfmp-menu-theme").addEventListener("click", () => {
        this._closeMgrMenu();
        this.toggleGlassTheme();
      });
      mgrMenu.querySelector("#dfmp-menu-settings").addEventListener("click", () => {
        this._closeMgrMenu();
        this._switchTab("settings");
      });
      backdrop.querySelector("#dfmp-settings-back").addEventListener("click", () => {
        this._switchTab("market");
      });

      // Marketplace search & refresh
      searchInp.addEventListener("input", () => {
        this.marketSearch = searchInp.value.trim().toLowerCase();
        this._renderMarketList();
      });
      mgrMenu.querySelector("#dfmp-btn-refresh-market").addEventListener("click", () => {
        this._closeMgrMenu();
        this.refreshMarketplace({ silent: false, forcePrompt: false });
      });

      // Batch update installed plugins (independent of core!)
      backdrop.querySelector("#dfmp-btn-update-all-plugins").addEventListener("click", async () => {
        await this.updateAllInstalledPlugins();
      });

      // Settings: Registry URL
      const inpReg = backdrop.querySelector("#dfmp-inp-registry-url");
      const regMsg = backdrop.querySelector("#dfmp-registry-msg");
      backdrop.querySelector("#dfmp-btn-save-registry").addEventListener("click", async () => {
        const clean = normalizeRegistryUrl(inpReg.value) || DEFAULT_REGISTRY_SOURCES[0];
        inpReg.value = clean;
        storageSet("registry_url", clean);
        const host = getHost();
        if (typeof host.setRegistryUrl === "function") host.setRegistryUrl(clean);
        regMsg.textContent = "已保存市场源，正在刷新插件目录...";
        regMsg.className = "dfmp-update-msg";
        const res = await this.refreshMarketplace({ silent: false });
        regMsg.textContent = res.ok ? `刷新成功（来源：${this.marketSourceUsed}）` : (res.message || "刷新失败");
        regMsg.className = "dfmp-update-msg " + (res.ok ? "ok" : "err");
      });

      // Settings: Core URL & one-button Check -> Update -> Reload flow (no need to leave Settings!)
      const inpCore = backdrop.querySelector("#dfmp-inp-core-url");
      const coreMsg = backdrop.querySelector("#dfmp-core-msg");
      const btnProbeCore = backdrop.querySelector("#dfmp-btn-probe-core");
      inpCore.addEventListener("input", () => {
        if (this.pendingCoreUpdate || this._coreUpdateNeedsReload) {
          this.pendingCoreUpdate = null;
          this._coreUpdateNeedsReload = false;
          this._syncCoreActionButton();
        }
      });
      btnProbeCore.addEventListener("click", async () => {
        if (this._coreUpdateNeedsReload) {
          location.reload();
          return;
        }
        if (this.pendingCoreUpdate) {
          btnProbeCore.disabled = true;
          btnProbeCore.textContent = "更新中...";
          coreMsg.textContent = `正在下载主插件 v${this.pendingCoreUpdate.remoteVersion}...`;
          coreMsg.className = "dfmp-update-msg";
          try {
            const upRes = await this.applyCoreUpdate();
            if (upRes && upRes.ok) {
              coreMsg.textContent = `已更新至 v${this._coreUpdatedVersion || upRes.version}，点击右侧按钮或按 F5 刷新生效`;
              coreMsg.className = "dfmp-update-msg ok";
            } else {
              coreMsg.textContent = (upRes && upRes.message) || "主插件更新失败";
              coreMsg.className = "dfmp-update-msg err";
            }
          } finally {
            btnProbeCore.disabled = false;
            this._syncCoreActionButton();
          }
          return;
        }

        const clean = normalizeUpdateBaseUrl(inpCore.value) || DEFAULT_CORE_UPDATE_BASE;
        inpCore.value = clean;
        storageSet("core_update_base_url", clean);
        const host = getHost();
        if (typeof host.setCoreBaseUrl === "function") host.setCoreBaseUrl(clean);
        btnProbeCore.disabled = true;
        btnProbeCore.textContent = "检测中...";
        coreMsg.textContent = "正在检测主插件核心版本...";
        coreMsg.className = "dfmp-update-msg";
        try {
          const res = await this.probeCoreUpdate({ baseUrl: clean, silent: false, forceShowPrompt: false });
          if (!res.ok) {
            coreMsg.textContent = res.message || "检测失败";
            coreMsg.className = "dfmp-update-msg err";
          } else if (res.hasUpdate) {
            coreMsg.textContent = `发现新版本 v${res.remoteVersion}（当前 v${res.localVersion}），点击右侧按钮直接更新`;
            coreMsg.className = "dfmp-update-msg ok";
          } else {
            coreMsg.textContent = `主插件已是最新版本 v${res.localVersion}`;
            coreMsg.className = "dfmp-update-msg ok";
          }
        } finally {
          btnProbeCore.disabled = false;
          this._syncCoreActionButton();
        }
      });

      backdrop.querySelector("#dfmp-btn-apply-core").addEventListener("click", async () => {
        await this.applyCoreUpdate();
      });

      backdrop.querySelector("#dfmp-btn-restore-defaults").addEventListener("click", () => {
        inpReg.value = DEFAULT_REGISTRY_SOURCES[0];
        inpCore.value = DEFAULT_CORE_UPDATE_BASE;
        storageSet("registry_url", DEFAULT_REGISTRY_SOURCES[0]);
        storageSet("core_update_base_url", DEFAULT_CORE_UPDATE_BASE);
        const host = getHost();
        if (typeof host.setRegistryUrl === "function") host.setRegistryUrl(DEFAULT_REGISTRY_SOURCES[0]);
        if (typeof host.setCoreBaseUrl === "function") host.setCoreBaseUrl(DEFAULT_CORE_UPDATE_BASE);
        coreMsg.textContent = "已恢复默认 GitHub Wiki 插件市场源与核心更新源";
        coreMsg.className = "dfmp-update-msg ok";
      });

      backdrop.querySelector("#dfmp-btn-clear-cache").addEventListener("click", async () => {
        const host = getHost();
        if (typeof host.clearCache === "function") await host.clearCache();
        for (const id of Array.from(this.modules.keys())) {
          this._unmountModule(id);
          this.modules.delete(id);
        }
        this.installedStore = {};
        this.pendingCoreUpdate = null;
        this.pendingPluginUpdates = [];
        storageSet("ignored_update_sig", "");
        storageSet("default_plugins_seeded_v1", false);
        this._syncInstalledAndMarketUI();
        this.toast("已清空已安装插件与更新缓存");
      });

      mgrMenu.querySelector("#dfmp-btn-reset-pos").addEventListener("click", () => {
        this._closeMgrMenu();
        this._dockCollapsed = false;
        storageSet("dock_collapsed", false);
        storageSet("dock_pos_v2", null);
        this._applyDefaultDockPosition();
        this.toast("已重置悬浮工具条至右侧默认位置");
      });
    }

    _applyDefaultDockPosition() {
      if (!this.dockEl) return;
      this.dockEl.style.left = "auto";
      this.dockEl.style.right = "14px";
      this.dockEl.style.top = "64px";
      this.dockEl.classList.add("vertical");
      this.dockEl.classList.remove("snap-left");
      this.dockEl.classList.toggle("collapsed", this._dockCollapsed);
    }

    _restoreDockLayout() {
      const saved = storageGet("dock_pos_v2", null);
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        const maxLeft = Math.max(8, window.innerWidth - 46);
        const maxTop = Math.max(8, window.innerHeight - 46);
        const l = Math.min(maxLeft, Math.max(8, saved.left));
        const t = Math.min(maxTop, Math.max(8, saved.top));
        this.dockEl.style.right = "auto";
        this.dockEl.style.left = l + "px";
        this.dockEl.style.top = t + "px";
        const isVert = saved.vertical !== undefined ? Boolean(saved.vertical) : (l <= 34 || l >= window.innerWidth - 78);
        this.dockEl.classList.toggle("vertical", isVert);
        this.dockEl.classList.toggle("snap-left", l <= 34);
        this.dockEl.classList.toggle("collapsed", this._dockCollapsed);
      } else {
        this._applyDefaultDockPosition();
      }
    }

    toggleDockCollapsed(forceState) {
      this._dockCollapsed = forceState === undefined ? !this._dockCollapsed : Boolean(forceState);
      storageSet("dock_collapsed", this._dockCollapsed);
      if (this.dockEl) this.dockEl.classList.toggle("collapsed", this._dockCollapsed);
      if (this._dockCollapsed) this._closePopover();
    }

    toggleGlassTheme() {
      this._glassTheme = this._glassTheme === "dark" ? "light" : "dark";
      storageSet("glass_theme", this._glassTheme);
      if (this.rootEl) this.rootEl.classList.toggle("theme-dark", this._glassTheme === "dark");
      const themeBtn = this.popoverEl ? this.popoverEl.querySelector("#dfmp-pop-theme") : null;
      if (themeBtn) {
        themeBtn.innerHTML = this._glassTheme === "dark"
          ? `${ICONS.sun}<span>切换浅色玻璃</span>`
          : `${ICONS.moon}<span>切换深色玻璃</span>`;
      }
      const menuThemeBtn = this.mgrMenuEl ? this.mgrMenuEl.querySelector("#dfmp-menu-theme") : null;
      if (menuThemeBtn) {
        menuThemeBtn.innerHTML = `<span class="dfmp-menu-item-l">${this._glassTheme === "dark" ? ICONS.sun : ICONS.moon}<span>${this._glassTheme === "dark" ? "切换浅色风格" : "切换深色风格"}</span></span>`;
      }
      if (this.cmdEl && this.cmdEl.classList.contains("open")) this._renderCmdPalette?.();
      if (this.modalEl && this.modalEl.classList.contains("open")) {
        this._renderMarketList();
        if (this.selectedDetailPluginId) this._renderDetailView();
      }
      this.bus.emit("theme:changed", { theme: this._glassTheme });
      this.toast(this._glassTheme === "dark" ? "已切换为深色磨砂风格" : "已切换为浅色磨砂风格");
    }

    openSidePanel(opts) {
      if (!this.sideSlotEl || !opts) return;
      const { id, title = "工具面板", badge = "", contentEl, width = 368, onClose = null } = opts;
      if (this.activeSidePanelId && this.activeSidePanelId !== id && typeof this.activeSideOnClose === "function") {
        try { this.activeSideOnClose(); } catch {}
      }
      this.activeSidePanelId = id || "custom";
      this.activeSideOnClose = onClose;
      this.sideSlotEl.style.width = `${Math.max(280, Math.min(540, Number(width) || 368))}px`;
      this.sideSlotEl.querySelector("#dfmp-side-title-text").textContent = title;
      const bEl = this.sideSlotEl.querySelector("#dfmp-side-badge");
      bEl.textContent = badge;
      bEl.style.display = badge ? "inline-flex" : "none";
      const bodyEl = this.sideSlotEl.querySelector("#dfmp-side-body");
      bodyEl.innerHTML = "";
      if (contentEl) bodyEl.appendChild(contentEl);
      this.sideSlotEl.classList.add("open");
    }

    closeSidePanel(onlyId) {
      if (!this.sideSlotEl) return;
      if (onlyId && this.activeSidePanelId !== onlyId) return;
      this.sideSlotEl.classList.remove("open");
      const cb = this.activeSideOnClose;
      this.activeSidePanelId = null;
      this.activeSideOnClose = null;
      if (typeof cb === "function") {
        try { cb(); } catch {}
      }
    }

    _togglePopover() {
      if (!this.popoverEl) return;
      if (this.popoverEl.classList.contains("open")) {
        this._closePopover();
        return;
      }
      this._renderPopoverTools();
      const dr = this.dockEl.getBoundingClientRect();
      const popW = 268;
      let left = dr.left - popW - 8;
      if (left < 10) left = Math.min(window.innerWidth - popW - 10, dr.right + 8);
      let top = Math.max(10, Math.min(window.innerHeight - 280, dr.top));
      this.popoverEl.style.left = left + "px";
      this.popoverEl.style.top = top + "px";
      this.popoverEl.classList.add("open");
    }

    _closePopover() {
      if (this.popoverEl) this.popoverEl.classList.remove("open");
    }

    _renderPopoverTools() {
      if (!this.popoverEl) return;
      const body = this.popoverEl.querySelector("#dfmp-pop-body");
      body.innerHTML = "";
      const enabledMods = Array.from(this.modules.entries()).filter(([, r]) => r.enabled);
      if (enabledMods.length === 0) {
        body.innerHTML = `<div style="padding:14px 8px;text-align:center;color:var(--dfmp-ink-2);font-size:11.5px;">暂未安装功能，点右下角进入插件市场挑选</div>`;
        return;
      }
      for (const [id, rec] of enabledMods) {
        const isAct = Boolean(rec.instance && typeof rec.instance.isActive === "function" && rec.instance.isActive());
        const btn = document.createElement("button");
        btn.className = "dfmp-pop-item" + (isAct ? " active" : "");
        btn.innerHTML = `
          <span class="dfmp-pop-item-left">
            ${rec.def.icon || ""}
            <span>${this._esc(rec.def.name || id)}</span>
          </span>
          ${rec.def.shortcut ? `<span class="dfmp-pop-kbd">${this._esc(rec.def.shortcut)}</span>` : ""}
        `;
        btn.addEventListener("click", () => {
          this._closePopover();
          if (rec.instance && typeof rec.instance.toggle === "function") rec.instance.toggle();
        });
        body.appendChild(btn);
      }
    }

    _bindCommandPalette(backdrop) {
      const inp = backdrop.querySelector("#dfmp-cmd-input");
      const list = backdrop.querySelector("#dfmp-cmd-list");
      let selectedIdx = 0;
      let currentItems = [];

      const render = () => {
        const q = inp.value.trim().toLowerCase();
        const items = [];
        for (const [id, rec] of this.modules.entries()) {
          if (!rec.enabled) continue;
          items.push({
            label: rec.def.name || id,
            sub: rec.def.shortcut ? `快捷键 ${rec.def.shortcut}` : "已安装功能",
            keywords: `${id} ${rec.def.name || ""} ${rec.def.shortName || ""} ${rec.def.description || ""}`.toLowerCase(),
            run: () => rec.instance && typeof rec.instance.toggle === "function" && rec.instance.toggle()
          });
        }
        items.push(
          { label: "打开 GitHub Wiki 插件市场", sub: "安装 / 卸载 / 升级功能", keywords: "插件市场 market store install", run: () => this.openManager("market") },
          { label: "切换深色 / 浅色磨砂主题", sub: this._glassTheme === "dark" ? "当前：深色" : "当前：浅色", keywords: "主题 深色 浅色 theme dark light", run: () => this.toggleGlassTheme() },
          { label: this._dockCollapsed ? "展开悬浮工具条" : "折叠工具条为隐形小圆钮", sub: "低存在感模式", keywords: "折叠 展开 隐藏 collapse dock", run: () => this.toggleDockCollapsed() },
          { label: "检测功能与主程序更新", sub: "GitHub Wiki", keywords: "更新 update check", run: () => { this.refreshMarketplace({ silent: false, forcePrompt: true }); this.probeCoreUpdate({ silent: false, forceShowPrompt: true }); } }
        );

        currentItems = q ? items.filter((it) => it.label.toLowerCase().includes(q) || it.keywords.includes(q)) : items;
        if (selectedIdx >= currentItems.length) selectedIdx = 0;
        list.innerHTML = "";
        if (currentItems.length === 0) {
          list.innerHTML = `<div style="padding:16px;text-align:center;color:var(--dfmp-ink-2);font-size:12px;">未找到匹配的命令</div>`;
          return;
        }
        currentItems.forEach((it, idx) => {
          const row = document.createElement("div");
          row.className = "dfmp-cmd-row" + (idx === selectedIdx ? " selected" : "");
          row.innerHTML = `<span>${this._esc(it.label)}</span><span style="font-size:11px;color:var(--dfmp-ink-2);">${this._esc(it.sub)}</span>`;
          row.addEventListener("mouseenter", () => { selectedIdx = idx; render(); });
          row.addEventListener("click", () => { this.closeCommandPalette(); it.run(); });
          list.appendChild(row);
        });
      };

      this._renderCmdPalette = () => { selectedIdx = 0; inp.value = ""; render(); };
      inp.addEventListener("input", () => { selectedIdx = 0; render(); });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); selectedIdx = (selectedIdx + 1) % Math.max(1, currentItems.length); render(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); selectedIdx = (selectedIdx - 1 + Math.max(1, currentItems.length)) % Math.max(1, currentItems.length); render(); }
        else if (e.key === "Enter" && currentItems[selectedIdx]) { e.preventDefault(); const fn = currentItems[selectedIdx].run; this.closeCommandPalette(); fn(); }
        else if (e.key === "Escape") { e.preventDefault(); this.closeCommandPalette(); }
      });
      backdrop.addEventListener("click", (e) => { if (e.target === backdrop) this.closeCommandPalette(); });
    }

    openCommandPalette() {
      if (!this.cmdEl) return;
      this._closePopover();
      this._renderCmdPalette?.();
      this.cmdEl.classList.add("open");
      setTimeout(() => this.cmdEl.querySelector("#dfmp-cmd-input")?.focus(), 20);
    }

    closeCommandPalette() {
      if (this.cmdEl) this.cmdEl.classList.remove("open");
    }

    _switchTab(tab) {
      this.activeTab = tab || "market";
      this._hideHoverPanel();
      if (typeof this._closeMgrMenu === "function") this._closeMgrMenu();
      if (!this.modalEl) return;
      for (const b of this.modalEl.querySelectorAll(".dfmp-seg-btn")) {
        b.classList.toggle("active", b.dataset.tab === this.activeTab);
      }
      for (const p of this.modalEl.querySelectorAll(".dfmp-tab-pane")) {
        p.classList.toggle("active", p.id === `dfmp-pane-${this.activeTab}`);
      }
    }

    _makeDraggable(box, handle) {
      let dragging = false;
      let movedDist = 0;
      let startX = 0, startY = 0, origLeft = 0, origTop = 0;

      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        dragging = true;
        movedDist = 0;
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
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        movedDist = Math.hypot(dx, dy);
        if (movedDist < 4) return;
        const nx = Math.max(6, Math.min(window.innerWidth - box.offsetWidth - 6, origLeft + dx));
        const ny = Math.max(6, Math.min(window.innerHeight - box.offsetHeight - 6, origTop + dy));
        box.style.right = "auto";
        box.style.left = nx + "px";
        box.style.top = ny + "px";
      });

      window.addEventListener("pointerup", () => {
        if (!dragging) return;
        dragging = false;
        // Click without dragging toggles collapsed ghost pill!
        if (movedDist < 4) {
          this.toggleDockCollapsed();
          return;
        }
        const r = box.getBoundingClientRect();
        const nearLeft = r.left <= 34;
        const nearRight = window.innerWidth - r.right <= 34;
        const vertical = nearLeft || nearRight;
        let finalLeft = Math.round(r.left);
        if (nearLeft) finalLeft = 10;
        else if (nearRight) finalLeft = Math.max(10, window.innerWidth - (vertical ? 40 : box.offsetWidth) - 10);
        box.classList.toggle("vertical", vertical);
        box.classList.toggle("snap-left", nearLeft);
        box.style.right = "auto";
        box.style.left = finalLeft + "px";
        storageSet("dock_pos_v2", { left: finalLeft, top: Math.round(r.top), vertical });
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

    toast(msg, durationMs = 3400, tone) {
      if (!this.toastEl) return;
      const text = String(msg == null ? "" : msg);
      let kind = tone;
      if (!kind) {
        if (/未检测|暂无|失败|错误|异常|请先|最多|无法|停用|忽略/.test(text)) kind = "warn";
        else if (/已复制|已隐藏|已恢复|已安装|已更新|已升级|已启用|已切换|已重置|已清空|已置顶|成功|完成/.test(text)) kind = "ok";
        else kind = "info";
      }
      const ico = kind === "warn" ? ICONS.toastWarn : (kind === "ok" ? ICONS.toastOk : ICONS.toastInfo);
      this.toastEl.innerHTML = `<span class="dfmp-toast-ico is-${kind}">${ico}</span><span class="dfmp-toast-msg">${this._esc(text)}</span>`;
      this.toastEl.classList.remove("show");
      void this.toastEl.offsetWidth;
      this.toastEl.classList.add("show");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastEl.classList.remove("show");
      }, Math.max(1800, Number(durationMs) || 3400));
    }

    getConfiguredRegistryUrl() {
      const host = getHost();
      const saved = storageGet("registry_url", null);
      if (saved && String(saved).trim()) return normalizeRegistryUrl(saved);
      return normalizeRegistryUrl(host.defaultRegistryUrl || DEFAULT_REGISTRY_SOURCES[0]);
    }

    getConfiguredCoreBaseUrl() {
      const host = getHost();
      const saved = storageGet("core_update_base_url", null);
      if (saved && String(saved).trim()) return normalizeUpdateBaseUrl(saved);
      return normalizeUpdateBaseUrl(host.defaultCoreBaseUrl || DEFAULT_CORE_UPDATE_BASE);
    }

    getInstalledCoreVersion() {
      const host = getHost();
      if (typeof host.getInstalledCoreVersion === "function") {
        const v = host.getInstalledCoreVersion();
        if (v) return String(v);
      }
      return CORE_VERSION;
    }

    /* ===== Marketplace Fetch, Independent Install / Uninstall / Per-Plugin Update ===== */
    async _fetchTextWithMirrors(urls) {
      const host = getHost();
      let lastErr = null;
      for (const u of urls) {
        if (!u) continue;
        try {
          const text = typeof host.fetchText === "function"
            ? await host.fetchText(u)
            : await fetch(u, { cache: "no-store" }).then((r) => {
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.text();
              });
          return { ok: true, text, url: u };
        } catch (err) {
          lastErr = err;
        }
      }
      return { ok: false, message: lastErr && lastErr.message ? lastErr.message : "网络请求失败" };
    }

    async refreshMarketplace(opts) {
      const { silent = true, forcePrompt = false } = opts || {};
      this.marketLoading = true;
      this.marketError = "";
      this._renderMarketStatus();

      const customUrl = this.getConfiguredRegistryUrl();
      const candidates = [];
      if (customUrl) candidates.push(customUrl);
      for (const s of DEFAULT_REGISTRY_SOURCES) {
        if (!candidates.includes(s)) candidates.push(s);
      }

      let loaded = null;
      let usedUrl = "";
      let lastErr = "";
      for (const u of candidates) {
        const res = await this._fetchTextWithMirrors([u]);
        if (!res.ok) {
          lastErr = res.message;
          continue;
        }
        try {
          const parsed = parseRegistryPayload(res.text);
          if (parsed && Array.isArray(parsed.plugins)) {
            loaded = parsed;
            usedUrl = u;
            break;
          }
        } catch (err) {
          lastErr = "市场清单解析失败: " + (err && err.message ? err.message : err);
        }
      }

      // Offline fallback: synthesize registry from built-in offline bank if network unavailable
      if (!loaded && global.__DFM_OFFLINE_REGISTRY__) {
        loaded = global.__DFM_OFFLINE_REGISTRY__;
        usedUrl = "内置离线目录";
      }

      this.marketLoading = false;
      if (!loaded) {
        this.marketError = `无法加载插件市场：${lastErr || "请检查网络连接"}`;
        this._syncInstalledAndMarketUI();
        return { ok: false, message: this.marketError };
      }

      this.marketRegistry = loaded;
      this.marketSourceUsed = usedUrl;
      await this._maybeSeedDefaultPluginsFromMarket();
      this._computePluginUpdates();
      this._syncInstalledAndMarketUI();

      if (this.pendingPluginUpdates.length > 0) {
        this._maybeShowUpdatePrompt({ force: forcePrompt });
      } else if (!silent) {
        this.toast(`插件市场已同步（共 ${loaded.plugins.length} 个可选功能）`);
      }

      return { ok: true, registry: loaded, source: usedUrl };
    }

    _computePluginUpdates() {
      const updates = [];
      const catalog = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins))
        ? this.marketRegistry.plugins
        : [];
      for (const pm of catalog) {
        if (!pm || !pm.id) continue;
        const inst = this.installedStore[pm.id];
        if (!inst) continue; // Only check updates for plugins the user actually chose to install!
        const curVer = inst.version || (this.modules.get(pm.id)?.def?.version) || "0.0.0";
        const nextVer = pm.version || "1.0.0";
        if (compareSemver(nextVer, curVer) > 0) {
          updates.push({
            id: pm.id,
            name: pm.name || inst.name || pm.id,
            from: curVer,
            to: nextVer,
            changelog: pm.changelog || "",
            pluginMeta: pm
          });
        }
      }
      this.pendingPluginUpdates = updates;
    }

    async installOrUpdatePlugin(pluginMeta, opts) {
      const { isUpdate = false, silent = false } = opts || {};
      if (!pluginMeta || !pluginMeta.id) return { ok: false, message: "无效的插件信息" };
      const id = String(pluginMeta.id);

      const urls = [];
      if (pluginMeta.entryUrl) urls.push(pluginMeta.entryUrl);
      if (Array.isArray(pluginMeta.mirrorUrls)) {
        for (const u of pluginMeta.mirrorUrls) {
          if (u && !urls.includes(u)) urls.push(u);
        }
      }

      let code = "";
      let fetchRes = await this._fetchTextWithMirrors(urls);
      if (fetchRes.ok && fetchRes.text) {
        code = fetchRes.text;
      } else if (!isUpdate && global.__DFM_OFFLINE_PLUGIN_BANK__ && global.__DFM_OFFLINE_PLUGIN_BANK__[id]) {
        // Offline install fallback if GitHub is temporarily unreachable
        code = global.__DFM_OFFLINE_PLUGIN_BANK__[id];
      } else {
        const msg = `下载插件「${pluginMeta.name || id}」失败：${fetchRes.message || "网络错误"}`;
        this.toast(msg, 3600);
        return { ok: false, message: msg };
      }

      const prevRec = this.installedStore[id];
      const enabled = prevRec ? prevRec.enabled !== false : true;
      const rec = {
        id,
        name: pluginMeta.name || id,
        shortName: pluginMeta.shortName || pluginMeta.name || id,
        version: pluginMeta.version || "1.0.0",
        category: pluginMeta.category || "",
        description: pluginMeta.description || "",
        entryUrl: pluginMeta.entryUrl || "",
        wikiDocUrl: pluginMeta.wikiDocUrl || "",
        enabled,
        code,
        installedAt: new Date().toISOString()
      };

      // Save independently and hot-execute immediately without page reload!
      this.installedStore[id] = rec;
      const host = getHost();
      if (typeof host.saveInstalledPlugin === "function") {
        await Promise.resolve(host.saveInstalledPlugin(rec));
      } else {
        storageSet("installed_plugins_v2", this.installedStore);
      }

      await this._execPluginCode(code, `market/${id}@${rec.version}.js`);
      this._computePluginUpdates();
      this._syncInstalledAndMarketUI();
      if (!silent) {
        this.toast(
          isUpdate
            ? `已单独升级「${rec.name}」至 v${rec.version}`
            : `已安装并启用「${rec.name}」v${rec.version}`
        );
      }
      return { ok: true, record: rec };
    }

    async uninstallPlugin(id) {
      storageSet("default_plugins_seeded_v1", true);
      const rec = this.installedStore[id];
      const label = (rec && rec.name) || (this.modules.get(id)?.def?.name) || id;
      this._unmountModule(id);
      this.modules.delete(id);
      delete this.installedStore[id];
      const host = getHost();
      if (typeof host.removeInstalledPlugin === "function") {
        await Promise.resolve(host.removeInstalledPlugin(id));
      } else {
        storageSet("installed_plugins_v2", this.installedStore);
      }
      this._computePluginUpdates();
      this._syncInstalledAndMarketUI();
      this.toast(`已卸载功能「${label}」`);
    }

    async updateAllInstalledPlugins() {
      const list = this.pendingPluginUpdates.slice();
      if (list.length === 0) {
        this.toast("所有已安装功能均已是最新版本");
        return { ok: true };
      }
      let okCnt = 0;
      for (const u of list) {
        const res = await this.installOrUpdatePlugin(u.pluginMeta, { isUpdate: true });
        if (res.ok) okCnt += 1;
      }
      if (this.pendingPluginUpdates.length === 0 && !this.pendingCoreUpdate && this.updateCardEl) {
        this.updateCardEl.classList.remove("open");
      }
      this.toast(`已完成 ${okCnt}/${list.length} 个功能插件的独立升级`);
      return { ok: okCnt > 0 };
    }

    /* ===== Independent Main Platform (Core) Update Detection ===== */
    async probeCoreUpdate(opts) {
      const { baseUrl, silent = true, forceShowPrompt = false } = opts || {};
      const cleanBase = normalizeUpdateBaseUrl(baseUrl || this.getConfiguredCoreBaseUrl());
      if (!cleanBase) return { ok: false, hasUpdate: false, message: "未配置主插件更新源" };

      const host = getHost();
      let manifestRes;
      if (typeof host.probeCoreUpdate === "function") {
        manifestRes = await host.probeCoreUpdate(cleanBase);
      } else {
        const r = await this._fetchTextWithMirrors([`${cleanBase}/manifest.json`]);
        manifestRes = r.ok ? { ok: true, manifest: JSON.parse(r.text), resolvedBaseUrl: cleanBase } : r;
      }

      if (!manifestRes || !manifestRes.ok || !manifestRes.manifest) {
        return { ok: false, hasUpdate: false, message: (manifestRes && manifestRes.message) || "无法读取主插件清单" };
      }

      const m = manifestRes.manifest;
      const localVersion = this.getInstalledCoreVersion();
      const remoteVersion = String((m.core && m.core.version) || m.platformVersion || localVersion);
      const hasUpdate = compareSemver(remoteVersion, localVersion) > 0;

      this.pendingCoreUpdate = hasUpdate
        ? {
            localVersion,
            remoteVersion,
            changelog: m.changelog || "",
            updatedAt: m.updatedAt || "",
            resolvedBaseUrl: manifestRes.resolvedBaseUrl || cleanBase,
            manifest: m
          }
        : null;

      this._syncInstalledAndMarketUI();
      if (hasUpdate && (forceShowPrompt || !(this.modalEl && this.modalEl.classList.contains("open")))) {
        this._maybeShowUpdatePrompt({ force: forceShowPrompt });
      } else if (!hasUpdate && !silent) {
        this.toast(`主插件已是最新版本 v${localVersion}`);
      }
      return { ok: true, hasUpdate, localVersion, remoteVersion };
    }

    async applyCoreUpdate() {
      const cu = this.pendingCoreUpdate;
      if (!cu) {
        this.toast("当前主插件已是最新版本");
        return { ok: false, message: "无可用主插件更新" };
      }
      const host = getHost();
      if (typeof host.applyCoreUpdate !== "function") {
        this.toast("请通过油猴或扩展面板更新主插件至 v" + cu.remoteVersion, 4000);
        return { ok: false, message: "当前运行模式需在油猴/扩展商店更新主插件外壳" };
      }
      const res = await host.applyCoreUpdate(cu.resolvedBaseUrl, cu.manifest);
      if (res && res.ok) {
        this.pendingCoreUpdate = null;
        this._coreUpdateNeedsReload = true;
        this._coreUpdatedVersion = cu.remoteVersion;
        this._syncInstalledAndMarketUI();
        if (this.updateCardEl && this.pendingPluginUpdates.length === 0) {
          this.updateCardEl.classList.remove("open");
        }
        this.toast(`主插件已下载 v${cu.remoteVersion}，请按 F5 刷新页面生效（已装功能不受影响）`, 5200, "ok");
        return res;
      }
      this.toast("主插件更新失败：" + ((res && res.message) || "未知错误"), 3600);
      return res || { ok: false };
    }

    /* ===== Non-Blocking Update Confirmation Prompt ===== */
    _getUpdateSignature() {
      const parts = [];
      for (const u of this.pendingPluginUpdates) parts.push(`p:${u.id}@${u.to}`);
      if (this.pendingCoreUpdate) parts.push(`c:${this.pendingCoreUpdate.remoteVersion}`);
      return parts.sort().join("|");
    }

    _maybeShowUpdatePrompt(opts) {
      const { force = false } = opts || {};
      const sig = this._getUpdateSignature();
      if (!sig || !this.updateCardEl) return;
      if (!force && storageGet("ignored_update_sig", "") === sig) return;

      const hasPluginUpd = this.pendingPluginUpdates.length > 0;
      const hasCoreUpd = Boolean(this.pendingCoreUpdate);

      const headingEl = this.updateCardEl.querySelector("#dfmp-uc-heading");
      const verEl = this.updateCardEl.querySelector("#dfmp-uc-ver");
      const logEl = this.updateCardEl.querySelector("#dfmp-uc-changelog");
      const btnApply = this.updateCardEl.querySelector("#dfmp-uc-apply");

      const lines = [];
      if (hasPluginUpd && hasCoreUpd) {
        headingEl.textContent = "发现插件与主程序更新";
        verEl.textContent = `${this.pendingPluginUpdates.length} 功能 + 主程序`;
      } else if (hasPluginUpd) {
        headingEl.textContent = "已装功能有新版本";
        verEl.textContent = `${this.pendingPluginUpdates.length} 个功能可单独升级`;
      } else {
        headingEl.textContent = "主插件平台有新版本";
        verEl.textContent = `Core v${this.pendingCoreUpdate.localVersion} → v${this.pendingCoreUpdate.remoteVersion}`;
      }

      for (const u of this.pendingPluginUpdates) {
        lines.push(
          `<div class="dfmp-uc-change-item"><span class="dfmp-uc-badge-upd">功能</span><span><b>${this._esc(u.name)}</b> v${this._esc(u.from)} → v${this._esc(u.to)}${u.changelog ? " · " + this._esc(u.changelog) : ""}</span></div>`
        );
      }
      if (hasCoreUpd) {
        const cu = this.pendingCoreUpdate;
        lines.push(
          `<div class="dfmp-uc-change-item"><span class="dfmp-uc-badge-add">主插件</span><span>平台核心 v${this._esc(cu.localVersion)} → v${this._esc(cu.remoteVersion)}${cu.changelog ? " · " + this._esc(cu.changelog) : ""}</span></div>`
        );
      }

      logEl.innerHTML = lines.join("");
      btnApply.disabled = false;
      btnApply.textContent = hasPluginUpd && !hasCoreUpd ? "单独更新功能" : "立即更新";
      this.updateCardEl.classList.add("open");
    }

    async _applyPromptUpdates() {
      const btn = this.updateCardEl ? this.updateCardEl.querySelector("#dfmp-uc-apply") : null;
      if (btn) { btn.disabled = true; btn.textContent = "更新中..."; }
      try {
        if (this.pendingPluginUpdates.length > 0) {
          await this.updateAllInstalledPlugins();
        }
        if (this.pendingCoreUpdate) {
          await this.applyCoreUpdate();
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "立即更新"; }
      }
    }

    _scheduleAutoChecks() {
      if (this._autoCheckScheduled) return;
      this._autoCheckScheduled = true;
      setTimeout(async () => {
        await this.refreshMarketplace({ silent: true, forcePrompt: false }).catch(() => {});
        await this.probeCoreUpdate({ silent: true, forceShowPrompt: false }).catch(() => {});
      }, 1500);
    }

    /* ===== Manager & Marketplace UI Rendering ===== */
    openManager(initialTab) {
      if (!this.modalEl) return;
      const host = getHost();
      this.modalEl.querySelector("#dfmp-mgr-mode").textContent =
        `${host.modeLabel || host.mode || "Platform"} · Core v${CORE_VERSION}`;

      const engState = this.modalEl.querySelector("#dfmp-mgr-engine-state");
      engState.innerHTML = this.bridge.engineReady
        ? `${ICONS.dotOn}<span>引擎已连接 (${this._esc(this.bridge.cameraId || "default")})</span>`
        : `${ICONS.dotOff}<span>等待 3D 画布初始化</span>`;
      engState.style.color = this.bridge.engineReady ? "var(--dfmp-ok)" : "var(--dfmp-warn)";

      this.modalEl.querySelector("#dfmp-inp-registry-url").value = this.getConfiguredRegistryUrl();
      this.modalEl.querySelector("#dfmp-inp-core-url").value = this.getConfiguredCoreBaseUrl();

      const tabToOpen = initialTab || (Object.keys(this.installedStore).length === 0 ? "market" : this.activeTab);
      this._switchTab(tabToOpen);
      this._syncInstalledAndMarketUI();
      this.modalEl.classList.add("open");

      if (!this.marketRegistry && !this.marketLoading) {
        this.refreshMarketplace({ silent: true });
      }
    }

    closeManager() {
      this._hideHoverPanel();
      if (typeof this._closeMgrMenu === "function") this._closeMgrMenu();
      if (this.modalEl) this.modalEl.classList.remove("open");
    }

    openPluginDetail(pluginId) {
      if (!pluginId) return;
      this.selectedDetailPluginId = String(pluginId);
      if (this.modalEl && !this.modalEl.classList.contains("open")) {
        this.openManager("market");
      } else {
        this._switchTab("market");
      }
      this._renderDetailView();
    }

    closePluginDetail() {
      this.selectedDetailPluginId = null;
      this._hideHoverPanel();
      this._renderMarketList();
    }

    _syncInstalledAndMarketUI() {
      const hasAnyUpdate = this.pendingPluginUpdates.length > 0 || Boolean(this.pendingCoreUpdate);
      if (this.updateDotEl) {
        this.updateDotEl.classList.toggle("show", hasAnyUpdate);
      }
      this._refreshDockModuleVisibility();
      this._updateDockEngagedState();
      if (!this.modalEl) return;

      const marketCount = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins))
        ? this.marketRegistry.plugins.length
        : 0;
      const instCount = Object.keys(this.installedStore).length;

      this.modalEl.querySelector("#dfmp-tab-cnt-market").textContent = String(marketCount);
      const instBadge = this.modalEl.querySelector("#dfmp-tab-cnt-installed");
      instBadge.textContent = this.pendingPluginUpdates.length > 0
        ? `${instCount} · ${this.pendingPluginUpdates.length}新`
        : String(instCount);
      instBadge.classList.toggle("warn", this.pendingPluginUpdates.length > 0);

      const coreBadge = this.modalEl.querySelector("#dfmp-tab-cnt-core");
      if (coreBadge) coreBadge.classList.toggle("show", Boolean(this.pendingCoreUpdate));

      // Update banners inside modal
      const instBanner = this.modalEl.querySelector("#dfmp-installed-update-banner");
      instBanner.classList.toggle("show", this.pendingPluginUpdates.length > 0);
      if (this.pendingPluginUpdates.length > 0) {
        const names = this.pendingPluginUpdates.map((u) => `${u.name} (${u.from}→${u.to})`).join("、");
        this.modalEl.querySelector("#dfmp-installed-update-text").textContent = `可单独升级：${names}`;
      }

      const coreBanner = this.modalEl.querySelector("#dfmp-core-update-banner");
      coreBanner.classList.toggle("show", Boolean(this.pendingCoreUpdate));
      if (this.pendingCoreUpdate) {
        this.modalEl.querySelector("#dfmp-core-update-text").textContent =
          `主插件核心发现新版本 v${this.pendingCoreUpdate.localVersion} → v${this.pendingCoreUpdate.remoteVersion}`;
      }
      this._syncCoreActionButton();

      const footInfo = this.mgrMenuEl ? this.mgrMenuEl.querySelector("#dfmp-mgr-foot-info") : null;
      if (footInfo) footInfo.textContent = `Core v${CORE_VERSION} · 已装 ${instCount}/${marketCount}`;

      this._renderMarketStatus();
      this._renderMarketCategories();
      this._renderMarketList();
      if (this.selectedDetailPluginId) this._renderDetailView();
      this._renderInstalledList();
    }

    _syncCoreActionButton() {
      if (!this.modalEl) return;
      const btn = this.modalEl.querySelector("#dfmp-btn-probe-core");
      if (!btn || btn.disabled) return;
      if (this._coreUpdateNeedsReload) {
        btn.textContent = "刷新生效 (F5)";
        btn.className = "dfmp-btn primary";
      } else if (this.pendingCoreUpdate) {
        btn.textContent = `立即更新 v${this.pendingCoreUpdate.remoteVersion}`;
        btn.className = "dfmp-btn primary";
      } else {
        btn.textContent = "检测主插件更新";
        btn.className = "dfmp-btn";
      }
    }

    _renderMarketStatus() {
      if (!this.mgrMenuEl) return;
      const el = this.mgrMenuEl.querySelector("#dfmp-market-status");
      if (!el) return;
      if (this.marketLoading) {
        el.textContent = "同步市场目录中...";
        el.className = "dfmp-menu-meta";
      } else if (this.marketError) {
        el.textContent = this.marketError;
        el.className = "dfmp-menu-meta err";
      } else if (this.marketRegistry) {
        const srcLabel = /10\.36\.9\.11|Erp-Plugin/i.test(this.marketSourceUsed)
          ? "内网 Gitea"
          : (this.marketSourceUsed.includes("/wiki/")
              ? "GitHub Wiki"
              : (this.marketSourceUsed.includes("jsdelivr") ? "jsDelivr 镜像" : this.marketSourceUsed));
        el.textContent = `${srcLabel} · ${this.marketRegistry.updatedAt || "-"}`;
        el.className = "dfmp-menu-meta ok";
      }
    }

    _renderMarketCategories() {
      if (!this.modalEl) return;
      const wrap = this.modalEl.querySelector("#dfmp-cat-pills");
      const plugins = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins)) ? this.marketRegistry.plugins : [];
      const cats = ["全部"];
      for (const p of plugins) {
        if (p && p.category && !cats.includes(p.category)) cats.push(p.category);
      }
      if (!cats.includes(this.marketCategory)) this.marketCategory = "全部";
      wrap.innerHTML = "";
      for (const c of cats) {
        const b = document.createElement("button");
        b.className = "dfmp-cat-pill" + (c === this.marketCategory ? " active" : "");
        b.textContent = c;
        b.addEventListener("click", () => {
          this.marketCategory = c;
          this._renderMarketCategories();
          this._renderMarketList();
        });
        wrap.appendChild(b);
      }
    }

    _getMergedPluginMeta(pluginMeta) {
      if (!pluginMeta || !pluginMeta.id) return pluginMeta;
      const modEntry = this.modules.get(pluginMeta.id);
      const def = modEntry && modEntry.def ? modEntry.def : null;
      const inst = this.installedStore[pluginMeta.id];
      const mergedPedestal = {
        ...(pluginMeta.pedestal || {}),
        ...(def && def.pedestal ? def.pedestal : {})
      };
      if (modEntry && modEntry.instance && typeof modEntry.instance.renderPedestal === "function") {
        mergedPedestal.renderPedestal = modEntry.instance.renderPedestal;
      }
      return {
        ...pluginMeta,
        icon: (def && def.icon) || pluginMeta.icon || ICONS.defaultPlugin,
        highlights: (pluginMeta.highlights && pluginMeta.highlights.length) ? pluginMeta.highlights : (def && def.highlights) || [],
        usage: (pluginMeta.usage && pluginMeta.usage.length) ? pluginMeta.usage : (def && def.usage) || [],
        pedestal: mergedPedestal,
        _installedRec: inst || null,
        _modEntry: modEntry || null
      };
    }

    _buildTrophyPedestalSlot(rawMeta, opts) {
      const { mode = "wall", index = 1 } = opts || {};
      const p = this._getMergedPluginMeta(rawMeta);
      const inst = p._installedRec;
      const hasUpd = Boolean(inst && compareSemver(p.version || "1.0.0", inst.version || "0.0.0") > 0);
      const ped = resolvePedestalConfig(p.pedestal, this._glassTheme);
      const iconSvg = sanitizeSvgMarkup(p.icon);
      const slabThickness = Math.max(14, Math.min(30, Math.round(ped.thickness * 0.48)));
      const serialLine = `${String(index).padStart(2, "0")} / ${(ped.plaqueText || p.category || "PLUGIN").toUpperCase()}`;
      const metaLine = `v${p.version || "1.0.0"}${p.shortcut ? ` · Key ${p.shortcut}` : ""}`;

      const slot = document.createElement("div");
      slot.className = "dfmp-trophy-slot";
      slot.tabIndex = mode === "wall" ? 0 : -1;
      slot.dataset.pluginId = p.id;
      slot.style.setProperty("--ped-depth", `${ped.depth}px`);
      slot.style.setProperty("--ped-thickness", `${slabThickness}px`);
      slot.style.setProperty("--ped-top", ped.topColor);
      slot.style.setProperty("--ped-front", ped.frontColor);
      slot.style.setProperty("--ped-side", ped.sideColor);
      slot.style.setProperty("--ped-border", ped.borderColor);
      slot.style.setProperty("--ped-accent", ped.accentColor);
      slot.style.setProperty("--ped-glow", ped.glowColor);
      slot.style.setProperty("--ped-ink", ped.textColor);

      const dotHtml = hasUpd
        ? `<span class="dfmp-ped-dot upd" title="有新版本可升级"></span>`
        : (inst ? `<span class="dfmp-ped-dot" title="已安装"></span>` : "");

      slot.innerHTML = `
        <div class="dfmp-trophy-spotlight"></div>
        <div class="dfmp-trophy-hero">
          <div class="dfmp-trophy-emblem">${iconSvg}</div>
          <div class="dfmp-trophy-contact-shadow"></div>
        </div>
        <div class="dfmp-ped-scene">
          <div class="dfmp-ped-wall-shadow"></div>
          <div class="dfmp-ped-box pat-${this._esc(ped.pattern)}">
            <div class="dfmp-ped-face dfmp-ped-top"></div>
            <div class="dfmp-ped-face dfmp-ped-front"></div>
            <div class="dfmp-ped-face dfmp-ped-left"></div>
            <div class="dfmp-ped-face dfmp-ped-right"></div>
            <div class="dfmp-ped-face dfmp-ped-bottom"></div>
          </div>
        </div>
        <div class="dfmp-ped-caption">
          ${dotHtml}
          <span class="dfmp-ped-name">${this._esc(p.name || p.id)}</span>
        </div>
      `;

      // Invoke optional plugin-defined runtime pedestal customization hook!
      if (typeof ped.renderPedestal === "function") {
        try {
          const faces = {
            slot,
            stage: slot.querySelector(".dfmp-ped-scene"),
            box: slot.querySelector(".dfmp-ped-box"),
            top: slot.querySelector(".dfmp-ped-top"),
            front: slot.querySelector(".dfmp-ped-front"),
            left: slot.querySelector(".dfmp-ped-left"),
            right: slot.querySelector(".dfmp-ped-right"),
            hero: slot.querySelector(".dfmp-trophy-hero")
          };
          ped.renderPedestal(faces, {
            mode,
            theme: this._glassTheme,
            installed: Boolean(inst),
            hasUpdate: hasUpd,
            pluginId: p.id,
            version: p.version || "1.0.0"
          });
        } catch (err) {
          console.warn(`[DFMP] renderPedestal hook error (${p.id}):`, err);
        }
      }

      // Subtle interactive 3D tilt when moving cursor across the pedestal!
      const boxEl = slot.querySelector(".dfmp-ped-box");
      slot.addEventListener("mousemove", (e) => {
        const r = slot.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
        const rotY = (nx * (mode === "detail" ? 12 : 8)).toFixed(1);
        const rotX = (-21 - ny * 4).toFixed(1);
        boxEl.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(10px)`;
      });
      slot.addEventListener("mouseleave", () => {
        boxEl.style.transform = "";
      });

      if (mode === "wall") {
        slot.addEventListener("mouseenter", () => this._showHoverPanel(p, slot));
        slot.addEventListener("mouseleave", () => this._hideHoverPanel());
        slot.addEventListener("focus", () => this._showHoverPanel(p, slot));
        slot.addEventListener("blur", () => this._hideHoverPanel());
        slot.addEventListener("click", () => {
          this._hideHoverPanel();
          this.openPluginDetail(p.id);
        });
        slot.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this._hideHoverPanel();
            this.openPluginDetail(p.id);
          }
        });
      }

      return slot;
    }

    _showHoverPanel(p, slotEl) {
      if (!this.hoverPanelEl || !slotEl) return;
      const inst = p._installedRec;
      const hasUpd = Boolean(inst && compareSemver(p.version || "1.0.0", inst.version || "0.0.0") > 0);
      const ped = resolvePedestalConfig(p.pedestal, this._glassTheme);
      const iconSvg = sanitizeSvgMarkup(p.icon);
      const highlightsHtml = (p.highlights || []).slice(0, 3).map((h) =>
        `<li>${ICONS.check}<span>${this._esc(h)}</span></li>`
      ).join("");
      const tagsHtml = (p.tags || []).slice(0, 5).map((t) =>
        `<span class="dfmp-mc-tag">${this._esc(t)}</span>`
      ).join("");
      const statusTxt = hasUpd
        ? `可升级 v${inst.version} → v${p.version}`
        : (inst ? `已安装 v${inst.version}` : "未安装 · 点击进入详情安装");

      this.hoverPanelEl.innerHTML = `
        <div class="dfmp-hp-head">
          <span class="dfmp-hp-ico">${iconSvg}</span>
          <div style="min-width:0;flex:1;">
            <div class="dfmp-hp-title">${this._esc(p.name || p.id)}</div>
            <div class="dfmp-hp-meta">
              <span>v${this._esc(p.version || "1.0.0")}</span>
              ${p.category ? `<span>· ${this._esc(p.category)}</span>` : ""}
              ${p.shortcut ? `<span>· 快捷键 ${this._esc(p.shortcut)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="dfmp-hp-desc">${this._esc(p.description || "")}</div>
        ${highlightsHtml ? `<ul class="dfmp-hp-list">${highlightsHtml}</ul>` : ""}
        ${tagsHtml ? `<div class="dfmp-mc-tags">${tagsHtml}</div>` : ""}
        <div class="dfmp-hp-foot">
          <span style="color:var(--dfmp-ink-2);font-weight:500;">${this._esc(statusTxt)}</span>
          <span style="display:inline-flex;align-items:center;gap:3px;"><span>查看详情页</span>${ICONS.arrowRight}</span>
        </div>
      `;

      // Measure & clamp cleanly inside viewport (prefer right side, fallback left/top)
      this.hoverPanelEl.classList.add("open");
      const sr = slotEl.getBoundingClientRect();
      const pr = this.hoverPanelEl.getBoundingClientRect();
      const pad = 12;
      let left = sr.right + 12;
      if (left + pr.width > window.innerWidth - pad) {
        left = sr.left - pr.width - 12;
      }
      if (left < pad) {
        left = Math.max(pad, Math.min(window.innerWidth - pr.width - pad, sr.left + (sr.width - pr.width) / 2));
      }
      let top = sr.top + (sr.height - pr.height) / 2;
      top = Math.max(pad, Math.min(window.innerHeight - pr.height - pad, top));
      this.hoverPanelEl.style.left = `${Math.round(left)}px`;
      this.hoverPanelEl.style.top = `${Math.round(top)}px`;
    }

    _hideHoverPanel() {
      if (this.hoverPanelEl) this.hoverPanelEl.classList.remove("open");
    }

    _renderMarketList() {
      if (!this.modalEl) return;
      const wallView = this.modalEl.querySelector("#dfmp-market-wall-view");
      const detailView = this.modalEl.querySelector("#dfmp-market-detail-view");
      if (this.selectedDetailPluginId) {
        if (wallView) wallView.style.display = "none";
        if (detailView) detailView.classList.add("open");
        return;
      }
      if (wallView) wallView.style.display = "flex";
      if (detailView) detailView.classList.remove("open");

      const listEl = this.modalEl.querySelector("#dfmp-market-list");
      const plugins = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins)) ? this.marketRegistry.plugins : [];
      const q = this.marketSearch;

      const filtered = plugins.filter((p) => {
        if (!p || !p.id) return false;
        if (this.marketCategory !== "全部" && p.category !== this.marketCategory) return false;
        if (!q) return true;
        const hay = `${p.id} ${p.name || ""} ${p.description || ""} ${(p.tags || []).join(" ")}`.toLowerCase();
        return hay.includes(q);
      });

      listEl.innerHTML = "";
      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="dfmp-empty-state" style="grid-column:1 / -1;">${this.marketLoading ? "正在布置奖杯展示墙..." : "暂无匹配的功能插件"}</div>`;
        return;
      }

      filtered.forEach((p, idx) => {
        const slotEl = this._buildTrophyPedestalSlot(p, { mode: "wall", index: idx + 1 });
        listEl.appendChild(slotEl);
      });
    }

    _renderDetailView() {
      if (!this.modalEl || !this.selectedDetailPluginId) return;
      const wallView = this.modalEl.querySelector("#dfmp-market-wall-view");
      const detailView = this.modalEl.querySelector("#dfmp-market-detail-view");
      const plugins = (this.marketRegistry && Array.isArray(this.marketRegistry.plugins)) ? this.marketRegistry.plugins : [];
      const raw = plugins.find((x) => x && x.id === this.selectedDetailPluginId)
        || this.installedStore[this.selectedDetailPluginId];
      if (!raw) {
        this.selectedDetailPluginId = null;
        this._renderMarketList();
        return;
      }

      if (wallView) wallView.style.display = "none";
      detailView.classList.add("open");

      const p = this._getMergedPluginMeta(raw);
      const inst = p._installedRec;
      const hasUpd = Boolean(inst && compareSemver(p.version || "1.0.0", inst.version || "0.0.0") > 0);
      const ped = resolvePedestalConfig(p.pedestal, this._glassTheme);
      const isPinned = inst ? this._isModulePinned(p.id) : false;

      let actionBtns = "";
      if (!inst) {
        actionBtns = `<button class="dfmp-btn primary dfmp-det-install">立即安装到工作台</button>`;
      } else if (hasUpd) {
        actionBtns =
          `<button class="dfmp-btn warn dfmp-det-upgrade">单独升级至 v${this._esc(p.version)}</button>` +
          `<button class="dfmp-btn danger-outline dfmp-det-uninstall">卸载</button>`;
      } else {
        actionBtns =
          `<button class="dfmp-btn installed" disabled>${ICONS.check}<span>已安装 v${this._esc(inst.version || p.version)}</span></button>` +
          `<button class="dfmp-btn dfmp-det-pin">${isPinned ? ICONS.pinFill : ICONS.pin}<span>${isPinned ? "已置顶" : "置顶快捷条"}</span></button>` +
          `<button class="dfmp-btn danger-outline dfmp-det-uninstall">卸载</button>`;
      }

      const highlightsHtml = (p.highlights && p.highlights.length)
        ? p.highlights.map((h) => `<li>${ICONS.check}<span>${this._esc(h)}</span></li>`).join("")
        : `<li>${ICONS.check}<span>${this._esc(p.description || "开箱即用的 SMT DFM 独立增强插件")}</span></li>`;

      const usageHtml = (p.usage && p.usage.length)
        ? p.usage.map((u) => `<li>${ICONS.arrowRight}<span>${this._esc(u)}</span></li>`).join("")
        : `<li>${ICONS.arrowRight}<span>安装后从右侧悬浮条图标或 Alt+K 命令面板启用</span></li>`;

      const tagsHtml = (p.tags || []).map((t) => `<span class="dfmp-mc-tag">${this._esc(t)}</span>`).join("");
      const docLink = p.wikiDocUrl
        ? `<a class="dfmp-wiki-link" href="${this._esc(p.wikiDocUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.book}<span>Wiki 完整文档</span>${ICONS.ext}</a>`
        : "";

      detailView.innerHTML = `
        <div class="dfmp-detail-topbar">
          <button class="dfmp-btn" id="dfmp-det-back">${ICONS.arrowLeft}<span>返回奖杯展示墙</span></button>
          <div style="display:inline-flex;align-items:center;gap:10px;">
            ${docLink}
          </div>
        </div>

        <div class="dfmp-detail-hero">
          <div class="dfmp-detail-stage" id="dfmp-det-stage"></div>
          <div class="dfmp-detail-info">
            <div class="dfmp-detail-title-row">
              <span class="dfmp-detail-title">${this._esc(p.name || p.id)}</span>
              <span class="dfmp-tag">v${this._esc(p.version || "1.0.0")}</span>
              ${p.category ? `<span class="dfmp-mc-cat">${this._esc(p.category)}</span>` : ""}
              ${p.shortcut ? `<span class="dfmp-tag" style="font-family:var(--dfmp-mono);">快捷键 ${this._esc(p.shortcut)}</span>` : ""}
            </div>
            <div class="dfmp-detail-desc">${this._esc(p.description || "")}</div>
            <div class="dfmp-detail-meta-row">
              <span>作者：${this._esc(p.author || "SMT DFM Team")}</span>
              <span>更新日期：${this._esc(p.updatedAt || "-")}</span>
              <span>最低平台版本：Core v${this._esc(p.minCoreVersion || "2.0.0")}</span>
            </div>
            ${tagsHtml ? `<div class="dfmp-mc-tags">${tagsHtml}</div>` : ""}
            <div class="dfmp-detail-actions">${actionBtns}</div>
          </div>
        </div>

        ${p.changelog ? `<div class="dfmp-mc-changelog">版本说明：${this._esc(p.changelog)}</div>` : ""}

        <div class="dfmp-detail-grid">
          <div class="dfmp-detail-card">
            <div class="dfmp-detail-card-title">${ICONS.layers}<span>核心特性</span></div>
            <ul class="dfmp-detail-bullets">${highlightsHtml}</ul>
          </div>
          <div class="dfmp-detail-card">
            <div class="dfmp-detail-card-title">${ICONS.guide}<span>使用方式</span></div>
            <ul class="dfmp-detail-bullets">${usageHtml}</ul>
          </div>
          <div class="dfmp-detail-card" style="grid-column: 1 / -1;">
            <div class="dfmp-detail-card-title">${ICONS.code}<span>3D 奖杯底座与 SDK 规格（可供其他开发者参考）</span></div>
            <div class="dfmp-spec-kv">
              <span>插件 ID / 协议：</span><b>${this._esc(p.id)} · DFMPluginSDK v${SDK_VERSION}</b>
              <span>底座材质预设：</span><b>${this._esc(ped.preset)} · 纹理 ${this._esc(ped.pattern)}</b>
              <span>长方体几何：</span><b>伸出深度 ${ped.depth}px × 正面厚度 ${ped.thickness}px${ped.plaqueText ? ` · 铭牌 "${this._esc(ped.plaqueText)}"` : ""}</b>
            </div>
          </div>
        </div>
      `;

      // Mount interactive 3D trophy pedestal inside hero stage
      const stageEl = detailView.querySelector("#dfmp-det-stage");
      stageEl.appendChild(this._buildTrophyPedestalSlot(p, { mode: "detail" }));

      detailView.querySelector("#dfmp-det-back").addEventListener("click", () => this.closePluginDetail());
      const btnInst = detailView.querySelector(".dfmp-det-install");
      if (btnInst) {
        btnInst.addEventListener("click", async () => {
          btnInst.disabled = true;
          btnInst.textContent = "安装中...";
          await this.installOrUpdatePlugin(raw, { isUpdate: false });
          this._renderDetailView();
        });
      }
      const btnUpg = detailView.querySelector(".dfmp-det-upgrade");
      if (btnUpg) {
        btnUpg.addEventListener("click", async () => {
          btnUpg.disabled = true;
          btnUpg.textContent = "升级中...";
          await this.installOrUpdatePlugin(raw, { isUpdate: true });
          this._renderDetailView();
        });
      }
      const btnPin = detailView.querySelector(".dfmp-det-pin");
      if (btnPin) {
        btnPin.addEventListener("click", () => {
          this.togglePinModule(p.id);
          this._renderDetailView();
        });
      }
      const btnDel = detailView.querySelector(".dfmp-det-uninstall");
      if (btnDel) {
        btnDel.addEventListener("click", async () => {
          await this.uninstallPlugin(p.id);
          this._renderDetailView();
        });
      }
    }

    _renderInstalledList() {
      if (!this.modalEl) return;
      const listEl = this.modalEl.querySelector("#dfmp-installed-list");
      const recs = Object.values(this.installedStore);
      listEl.innerHTML = "";

      if (recs.length === 0) {
        listEl.innerHTML = `
          <div class="dfmp-empty-state">
            尚未安装任何功能插件。<br/>
            请切换到 <b>「插件市场」</b> 自由勾选你需要的工具！
          </div>
        `;
        return;
      }

      for (const rec of recs) {
        const modEntry = this.modules.get(rec.id);
        const updInfo = this.pendingPluginUpdates.find((u) => u.id === rec.id);
        const row = document.createElement("div");
        row.className = "dfmp-module-item";
        const sc = modEntry && modEntry.def && modEntry.def.shortcut
          ? `<span class="dfmp-tag" style="font-family:var(--dfmp-mono);">${this._esc(modEntry.def.shortcut)}</span>`
          : "";
        const isPinned = this._isModulePinned(rec.id);
        row.innerHTML = `
          <div style="min-width:0;flex:1;">
            <div class="dfmp-module-name">
              <span class="dfmp-inst-open-det" style="cursor:pointer;" title="点击查看插件详情页">${this._esc(rec.name || rec.id)}</span>
              <span class="dfmp-module-ver">v${this._esc(rec.version || "1.0.0")}</span>
              ${sc}
              ${updInfo ? `<span class="dfmp-uc-badge-upd">可升级 v${this._esc(updInfo.to)}</span>` : ""}
            </div>
            <div class="dfmp-module-desc">${this._esc(rec.description || (modEntry && modEntry.def && modEntry.def.description) || "")}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex:0 0 auto;">
            <button class="dfmp-pin-btn ${isPinned ? "pinned" : ""}" title="${isPinned ? "取消置顶（移入⋯更多抽屉）" : "置顶到快捷工具条（最多 4 个）"}">${isPinned ? ICONS.pinFill : ICONS.pin}</button>
            ${updInfo ? `<button class="dfmp-btn warn dfmp-inst-upg" style="height:26px;font-size:11.5px;">单独升级</button>` : ""}
            <button class="dfmp-btn danger-outline dfmp-inst-del" style="height:26px;font-size:11.5px;">卸载</button>
            <label class="dfmp-switch" title="启用或临时停用此功能">
              <input type="checkbox" ${rec.enabled !== false ? "checked" : ""} />
              <span class="dfmp-switch-slider"></span>
            </label>
          </div>
        `;
        row.querySelector(".dfmp-inst-open-det").addEventListener("click", () => {
          this.openPluginDetail(rec.id);
        });
        row.querySelector(".dfmp-pin-btn").addEventListener("click", () => {
          this.togglePinModule(rec.id);
        });
        const btnUpg = row.querySelector(".dfmp-inst-upg");
        if (btnUpg && updInfo) {
          btnUpg.addEventListener("click", async () => {
            btnUpg.disabled = true;
            btnUpg.textContent = "升级中...";
            await this.installOrUpdatePlugin(updInfo.pluginMeta, { isUpdate: true });
          });
        }
        row.querySelector(".dfmp-inst-del").addEventListener("click", async () => {
          await this.uninstallPlugin(rec.id);
        });
        row.querySelector("input").addEventListener("change", (e) => {
          this.setModuleEnabled(rec.id, e.target.checked);
        });
        listEl.appendChild(row);
      }
    }

    _esc(str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    /* ===== Unified Plugin Authoring SDK (v1) & Lifecycle ===== */
    definePlugin(spec) {
      if (!spec || typeof spec !== "object") {
        console.error("[DFMP SDK] definePlugin(spec) expects an object.");
        return false;
      }
      const id = String(spec.id || "").trim();
      if (!id || !/^[a-z0-9][a-z0-9-_]{1,38}$/.test(id)) {
        console.error("[DFMP SDK] Invalid plugin id (must be lowercase kebab-case):", spec.id);
        return false;
      }
      if (typeof spec.mount !== "function") {
        console.error(`[DFMP SDK] Plugin "${id}" must implement mount(ctx).`);
        return false;
      }
      if (spec.icon && !/^<svg[\s>]/i.test(String(spec.icon).trim())) {
        console.warn(`[DFMP SDK] Plugin "${id}" icon should be inline <svg> (zero Emoji policy). Falling back to default SVG.`);
      }
      const normalized = {
        apiVersion: Number(spec.apiVersion) || 1,
        ...spec,
        id,
        name: String(spec.name || id),
        shortName: String(spec.shortName || spec.name || id),
        version: String(spec.version || "1.0.0"),
        icon: sanitizeSvgMarkup(spec.icon),
        pedestal: spec.pedestal && typeof spec.pedestal === "object" ? { ...spec.pedestal } : {}
      };
      this.registerModule(normalized);
      return true;
    }

    registerModule(def) {
      if (!def || !def.id || typeof def.mount !== "function") {
        console.warn("[DFMP] Invalid module definition:", def);
        return;
      }
      const id = String(def.id);
      if (this.modules.has(id)) {
        this._unmountModule(id);
      }

      const instRec = this.installedStore[id];
      const enabled = instRec ? instRec.enabled !== false : (def.defaultEnabled !== false);
      const rec = {
        def,
        enabled,
        instance: null,
        btnEl: null,
        badgeEl: null,
        disposers: []
      };
      this.modules.set(id, rec);

      if (this._uiReady) {
        this._mountModuleIfEnabled(id);
        this._syncInstalledAndMarketUI();
      }
    }

    _mountAllRegisteredModules() {
      for (const id of this.modules.keys()) {
        this._mountModuleIfEnabled(id);
      }
    }

    _isModulePinned(id) {
      if (Array.isArray(this._pinnedIds)) {
        return this._pinnedIds.includes(id);
      }
      // Default: auto-pin up to first MAX_PINNED_SLOTS enabled modules
      const enabledIds = Array.from(this.modules.entries()).filter(([, r]) => r.enabled).map(([k]) => k);
      const idx = enabledIds.indexOf(id);
      return idx >= 0 && idx < MAX_PINNED_SLOTS;
    }

    togglePinModule(id) {
      const enabledIds = Array.from(this.modules.entries()).filter(([, r]) => r.enabled).map(([k]) => k);
      let pinned = Array.isArray(this._pinnedIds)
        ? this._pinnedIds.filter((x) => this.modules.has(x))
        : enabledIds.slice(0, MAX_PINNED_SLOTS);
      if (pinned.includes(id)) {
        pinned = pinned.filter((x) => x !== id);
        this.toast("已取消置顶（仍可在 ⋯ 抽屉或 Alt+K 中快速打开）");
      } else {
        if (pinned.length >= MAX_PINNED_SLOTS) {
          this.toast(`快捷条最多置顶 ${MAX_PINNED_SLOTS} 个常用图标以保持精简，请先取消一个`);
          return;
        }
        pinned.push(id);
        this.toast("已置顶到快捷工具条");
      }
      this._pinnedIds = pinned;
      storageSet("pinned_modules", pinned);
      this._refreshDockModuleVisibility();
      this._renderInstalledList();
    }

    _refreshDockModuleVisibility() {
      if (!this.dockModulesEl) return;
      let visibleCount = 0;
      for (const [id, rec] of this.modules.entries()) {
        if (!rec.btnEl) continue;
        const showOnDock = rec.enabled && this._isModulePinned(id);
        rec.btnEl.style.display = showOnDock ? "" : "none";
        if (showOnDock) visibleCount += 1;
      }
      const sepLeft = this.dockEl ? this.dockEl.querySelector("#dfmp-dock-sep-left") : null;
      const sepRight = this.dockEl ? this.dockEl.querySelector("#dfmp-dock-sep-right") : null;
      if (sepLeft) sepLeft.style.display = visibleCount > 0 ? "" : "none";
      if (sepRight) sepRight.style.display = visibleCount > 0 ? "" : "none";
    }

    _updateDockEngagedState() {
      if (!this.dockEl) return;
      let anyActive = false;
      for (const rec of this.modules.values()) {
        if (rec.btnEl && rec.btnEl.classList.contains("active")) {
          anyActive = true;
          break;
        }
      }
      this.dockEl.classList.toggle("engaged", anyActive);
    }

    _mountModuleIfEnabled(id) {
      const rec = this.modules.get(id);
      if (!rec || !rec.enabled || rec.instance || !this.dockModulesEl) return;

      const btn = document.createElement("button");
      btn.className = "dfmp-icon-btn";
      btn.dataset.moduleId = id;
      const tipLabel = `${rec.def.shortName || rec.def.name || id}${rec.def.shortcut ? ` · ${rec.def.shortcut}` : ""}`;
      btn.setAttribute("data-tip", tipLabel);
      const fallbackIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"></circle></svg>`;
      btn.innerHTML = `${rec.def.icon || fallbackIcon}<span class="dfmp-btn-badge"></span>`;

      const badge = btn.querySelector(".dfmp-btn-badge");
      this.dockModulesEl.appendChild(btn);
      rec.btnEl = btn;
      rec.badgeEl = badge;

      const disposers = [];
      rec.disposers = disposers;
      const registerDisposer = (fn) => {
        if (typeof fn === "function") disposers.push(fn);
      };

      const ctx = {
        apiVersion: 1,
        pluginId: id,
        bridge: this.bridge,
        bus: this.bus,
        platform: this,
        on: (evt, fn) => {
          const off = this.bus.on(evt, fn);
          registerDisposer(off);
          return off;
        },
        onDispose: (fn) => registerDisposer(fn),
        storage: {
          get: (k, fb) => storageGet(`mod_${id}_${k}`, fb),
          set: (k, v) => storageSet(`mod_${id}_${k}`, v),
          remove: (k) => storageSet(`mod_${id}_${k}`, undefined)
        },
        ui: {
          root: this.rootEl,
          toast: (m, d) => this.toast(m, d),
          openSidePanel: (opts) => this.openSidePanel({ ...opts, id: (opts && opts.id) || id }),
          closeSidePanel: () => this.closeSidePanel(id),
          getTheme: () => this._glassTheme,
          onThemeChange: (fn) => {
            const off = this.bus.on("theme:changed", (ev) => {
              if (typeof fn === "function") fn(ev && ev.theme ? ev.theme : this._glassTheme);
            });
            registerDisposer(off);
            return off;
          },
          registerShortcut: (key, handler, opts) => {
            const targetKey = String(key || "").toUpperCase();
            const wantCtrl = Boolean(opts && opts.ctrl);
            const wantAlt = Boolean(opts && opts.alt);
            const wantShift = Boolean(opts && opts.shift);
            const listener = (e) => {
              if (!targetKey || String(e.key || "").toUpperCase() !== targetKey) return;
              if (Boolean(e.ctrlKey || e.metaKey) !== wantCtrl || Boolean(e.altKey) !== wantAlt || Boolean(e.shiftKey) !== wantShift) return;
              const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
              if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) return;
              e.preventDefault();
              handler(e);
            };
            window.addEventListener("keydown", listener);
            const off = () => window.removeEventListener("keydown", listener);
            registerDisposer(off);
            return off;
          },
          setButtonActive: (active) => {
            btn.classList.toggle("active", Boolean(active));
            this._updateDockEngagedState();
            if (this.popoverEl && this.popoverEl.classList.contains("open")) {
              this._renderPopoverTools();
            }
          },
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
        this.toast(`功能 ${rec.def.name || id} 加载失败`);
      }

      btn.addEventListener("click", () => {
        if (rec.instance && typeof rec.instance.toggle === "function") {
          rec.instance.toggle();
        }
      });

      this._refreshDockModuleVisibility();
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
      if (Array.isArray(rec.disposers)) {
        for (const fn of rec.disposers) {
          try { fn(); } catch {}
        }
        rec.disposers = [];
      }
      rec.instance = null;
      if (rec.btnEl && rec.btnEl.parentNode) {
        rec.btnEl.parentNode.removeChild(rec.btnEl);
      }
      rec.btnEl = null;
      rec.badgeEl = null;
      this.closeSidePanel(id);
      this._refreshDockModuleVisibility();
      this._updateDockEngagedState();
    }

    async setModuleEnabled(id, enabled) {
      const rec = this.modules.get(id);
      const inst = this.installedStore[id];
      if (inst) {
        inst.enabled = Boolean(enabled);
        const host = getHost();
        if (typeof host.saveInstalledPlugin === "function") {
          await Promise.resolve(host.saveInstalledPlugin(inst));
        } else {
          storageSet("installed_plugins_v2", this.installedStore);
        }
      }
      if (rec) {
        rec.enabled = Boolean(enabled);
        if (rec.enabled) {
          this._mountModuleIfEnabled(id);
          this.toast(`已启用功能：${rec.def.name || id}`);
        } else {
          this._unmountModule(id);
          this.toast(`已停用功能：${rec.def.name || id}`);
        }
      }
      this._syncInstalledAndMarketUI();
    }

    _bindGlobalShortcuts() {
      window.addEventListener("keydown", (e) => {
        // Global Quick Command Palette: Alt + K (works even when dock is collapsed!)
        if (e.altKey && !e.ctrlKey && !e.metaKey && String(e.key || "").toLowerCase() === "k") {
          e.preventDefault();
          if (this.cmdEl && this.cmdEl.classList.contains("open")) this.closeCommandPalette();
          else this.openCommandPalette();
          return;
        }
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

  if (Array.isArray(global.__DFM_PENDING_MODULES__)) {
    for (const def of global.__DFM_PENDING_MODULES__) {
      global.DFMPlatform.definePlugin(def);
    }
    global.__DFM_PENDING_MODULES__ = [];
  }
})(window);

    })(pageWin);
  }
})();
