// ==UserScript==
// @name         SMT DFM ERP 增强插件平台（GitHub Wiki 插件市场 · 独立版）
// @namespace    https://github.com/qpyfy/DFM
// @version      2.2.7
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
  const BUILTIN_CORE_VERSION = "2.2.7";
  const pageWin = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;

  const BUILTIN_CSS = "/* SMT DFM ERP Plugin Platform — Low-Profile Adaptive Glass UI (v1.2.0)\n * Design principles:\n * - Subtle & unobtrusive when idle (translucent light glass, low opacity until hovered)\n * - Compact icon-first dock + edge-snap collapse (34px pill) + overflow popover for 10+ plugins\n * - Quick Command Palette (Alt+K) + Unified Side Panel Slot for future heavy modules\n * - 100% namespaced (.dfmp-*) to guarantee zero collision with JLC ERP styles\n */\n\n#dfm-platform-root {\n  --dfmp-glass: rgba(255, 255, 255, 0.78);\n  --dfmp-glass-strong: rgba(255, 255, 255, 0.95);\n  --dfmp-glass-border: rgba(15, 23, 42, 0.11);\n  --dfmp-glass-shadow: 0 4px 16px rgba(15, 23, 42, 0.09), 0 1px 3px rgba(15, 23, 42, 0.06);\n  --dfmp-glass-shadow-lg: 0 14px 36px rgba(15, 23, 42, 0.18), 0 2px 8px rgba(15, 23, 42, 0.08);\n  --dfmp-ink: #1e293b;\n  --dfmp-ink-2: #64748b;\n  --dfmp-ink-3: #94a3b8;\n  --dfmp-hover: rgba(15, 23, 42, 0.06);\n  --dfmp-accent: #2563eb;\n  --dfmp-accent-solid: #2563eb;\n  --dfmp-accent-soft: rgba(37, 99, 235, 0.11);\n  --dfmp-accent-hover: #1d4ed8;\n  --dfmp-ok: #059669;\n  --dfmp-warn: #d97706;\n  --dfmp-err: #ef4444;\n  --dfmp-surface: #ffffff;\n  --dfmp-surface-2: #f8fafc;\n  --dfmp-surface-card: #ffffff;\n  --dfmp-surface-subtle: rgba(15, 23, 42, 0.04);\n  --dfmp-border-light: #e2e8f0;\n  --dfmp-border-strong: #cbd5e1;\n  --dfmp-btn-bg: rgba(255, 255, 255, 0.85);\n  --dfmp-btn-hover: #f1f5f9;\n  --dfmp-input-bg: #ffffff;\n  --dfmp-tag-bg: #eff6ff;\n  --dfmp-tag-border: #bfdbfe;\n  --dfmp-tag-ink: #1d4ed8;\n  --dfmp-toast-bg: rgba(17, 24, 39, 0.95);\n  --dfmp-toast-ink: #ffffff;\n  --dfmp-toast-border: rgba(255, 255, 255, 0.16);\n  --dfmp-toast-shadow: 0 16px 38px rgba(0, 0, 0, 0.32), 0 4px 12px rgba(0, 0, 0, 0.18);\n  --dfmp-font: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif;\n  --dfmp-mono: Consolas, \"SFMono-Regular\", Menlo, Monaco, monospace;\n  position: fixed;\n  inset: 0;\n  z-index: 99990;\n  pointer-events: none;\n  font-family: var(--dfmp-font);\n  font-size: 12.5px;\n  line-height: 1.4;\n  color: var(--dfmp-ink);\n  -webkit-font-smoothing: antialiased;\n}\n\n#dfm-platform-root.theme-dark {\n  --dfmp-glass: rgba(15, 23, 42, 0.74);\n  --dfmp-glass-strong: rgba(15, 23, 42, 0.93);\n  --dfmp-glass-border: rgba(148, 163, 184, 0.24);\n  --dfmp-glass-shadow: 0 6px 20px rgba(2, 6, 23, 0.36);\n  --dfmp-glass-shadow-lg: 0 18px 44px rgba(2, 6, 23, 0.50);\n  --dfmp-ink: #f1f5f9;\n  --dfmp-ink-2: #94a3b8;\n  --dfmp-ink-3: #64748b;\n  --dfmp-hover: rgba(255, 255, 255, 0.09);\n  --dfmp-accent: #60a5fa;\n  --dfmp-accent-solid: #2563eb;\n  --dfmp-accent-soft: rgba(59, 130, 246, 0.24);\n  --dfmp-ok: #34d399;\n  --dfmp-warn: #fbbf24;\n  --dfmp-surface: #0f172a;\n  --dfmp-surface-2: #162033;\n  --dfmp-surface-card: #1e293b;\n  --dfmp-surface-subtle: rgba(255, 255, 255, 0.06);\n  --dfmp-border-light: rgba(148, 163, 184, 0.20);\n  --dfmp-border-strong: rgba(148, 163, 184, 0.34);\n  --dfmp-btn-bg: rgba(255, 255, 255, 0.07);\n  --dfmp-btn-hover: rgba(255, 255, 255, 0.13);\n  --dfmp-input-bg: #1e293b;\n  --dfmp-tag-bg: rgba(37, 99, 235, 0.24);\n  --dfmp-tag-border: rgba(96, 165, 250, 0.42);\n  --dfmp-tag-ink: #93c5fd;\n  --dfmp-toast-bg: rgba(255, 255, 255, 0.96);\n  --dfmp-toast-ink: #0f172a;\n  --dfmp-toast-border: rgba(15, 23, 42, 0.14);\n  --dfmp-toast-shadow: 0 18px 42px rgba(0, 0, 0, 0.55), 0 4px 12px rgba(0, 0, 0, 0.30);\n}\n\n#dfm-platform-root *,\n#dfm-platform-root *::before,\n#dfm-platform-root *::after {\n  box-sizing: border-box;\n}\n\n/* ===== Ultra-Compact Low-Profile Floating Dock (v2.2.0) ===== */\n.dfmp-dock {\n  position: fixed;\n  top: 64px;\n  right: 12px;\n  z-index: 99995;\n  pointer-events: auto;\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  padding: 3px 4px;\n  border-radius: 10px;\n  background: var(--dfmp-glass);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow);\n  backdrop-filter: blur(12px) saturate(140%);\n  -webkit-backdrop-filter: blur(12px) saturate(140%);\n  user-select: none;\n  opacity: 0.44;\n  transition: opacity 0.2s ease, background 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;\n}\n\n.dfmp-dock:hover,\n.dfmp-dock:focus-within,\n.dfmp-dock.engaged {\n  opacity: 1;\n  background: var(--dfmp-glass-strong);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n}\n\n.dfmp-dock.vertical {\n  flex-direction: column;\n  padding: 4px 3px;\n}\n\n.dfmp-dock.vertical .dfmp-dock-modules {\n  flex-direction: column;\n}\n\n.dfmp-dock.vertical .dfmp-dock-sep {\n  width: 14px;\n  height: 1px;\n  margin: 2px 0;\n}\n\n.dfmp-dock.collapsed {\n  padding: 2px;\n  border-radius: 99px;\n  opacity: 0.38;\n}\n\n.dfmp-dock.collapsed:hover,\n.dfmp-dock.collapsed.engaged {\n  opacity: 0.96;\n}\n\n.dfmp-dock.collapsed .dfmp-dock-modules,\n.dfmp-dock.collapsed .dfmp-dock-sep,\n.dfmp-dock.collapsed .dfmp-dock-extra {\n  display: none !important;\n}\n\n.dfmp-dock-handle {\n  position: relative;\n  width: 24px;\n  height: 24px;\n  border-radius: 7px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  cursor: grab;\n  color: var(--dfmp-ink-2);\n  transition: background 0.15s, color 0.15s;\n}\n\n.dfmp-dock-handle svg { width: 12px; height: 12px; }\n\n.dfmp-dock-handle:hover {\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink);\n}\n\n.dfmp-dock-handle:active {\n  cursor: grabbing;\n}\n\n.dfmp-dock.collapsed .dfmp-dock-handle {\n  border-radius: 99px;\n}\n\n.dfmp-status-dot {\n  position: absolute;\n  right: 3px;\n  bottom: 3px;\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--dfmp-warn);\n  border: 1px solid var(--dfmp-glass-strong);\n  transition: background 0.2s;\n}\n\n.dfmp-status-dot.ready {\n  background: var(--dfmp-ok);\n}\n\n.dfmp-dock-sep {\n  width: 1px;\n  height: 14px;\n  background: var(--dfmp-glass-border);\n  margin: 0 2px;\n  flex: 0 0 auto;\n}\n\n.dfmp-dock-modules {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n}\n\n.dfmp-dock-extra {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n}\n\n.dfmp-dock.vertical .dfmp-dock-extra {\n  flex-direction: column;\n}\n\n/* Featherweight Icon Tool Button (26x26px) */\n.dfmp-icon-btn {\n  position: relative;\n  width: 26px;\n  height: 26px;\n  padding: 0;\n  border: 1px solid transparent;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--dfmp-ink);\n  font-family: inherit;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  transition: background 0.14s, color 0.14s, border-color 0.14s, transform 0.1s;\n}\n\n.dfmp-icon-btn:hover {\n  background: var(--dfmp-hover);\n  color: var(--dfmp-accent);\n}\n\n.dfmp-icon-btn.active {\n  background: var(--dfmp-accent-soft);\n  border-color: rgba(37, 99, 235, 0.35);\n  color: var(--dfmp-accent);\n}\n\n.dfmp-icon-btn svg {\n  width: 13.5px;\n  height: 13.5px;\n  flex: 0 0 auto;\n}\n\n/* Subtle Hover Tooltip (never takes up layout width!) */\n.dfmp-icon-btn[data-tip]::after {\n  content: attr(data-tip);\n  position: absolute;\n  bottom: calc(100% + 7px);\n  left: 50%;\n  transform: translateX(-50%) translateY(3px);\n  padding: 4px 8px;\n  border-radius: 6px;\n  background: rgba(15, 23, 42, 0.92);\n  color: #f8fafc;\n  font-size: 11px;\n  font-weight: 500;\n  white-space: nowrap;\n  pointer-events: none;\n  opacity: 0;\n  transition: opacity 0.14s ease, transform 0.14s ease;\n  box-shadow: 0 4px 12px rgba(2, 6, 23, 0.25);\n  z-index: 99999;\n}\n\n.dfmp-dock.vertical .dfmp-icon-btn[data-tip]::after {\n  bottom: auto;\n  top: 50%;\n  left: auto;\n  right: calc(100% + 8px);\n  transform: translateY(-50%) translateX(3px);\n}\n\n.dfmp-dock.snap-left.vertical .dfmp-icon-btn[data-tip]::after {\n  right: auto;\n  left: calc(100% + 8px);\n  transform: translateY(-50%) translateX(-3px);\n}\n\n.dfmp-icon-btn[data-tip]:hover::after {\n  opacity: 1;\n  transform: translateX(-50%) translateY(0);\n}\n\n.dfmp-dock.vertical .dfmp-icon-btn[data-tip]:hover::after {\n  transform: translateY(-50%) translateX(0);\n}\n\n.dfmp-btn-badge {\n  display: none;\n  position: absolute;\n  top: -3px;\n  right: -3px;\n  min-width: 15px;\n  height: 15px;\n  padding: 0 4px;\n  border-radius: 99px;\n  background: #f97316;\n  color: #ffffff;\n  font-size: 9.5px;\n  font-weight: 700;\n  line-height: 15px;\n  text-align: center;\n  font-family: var(--dfmp-mono);\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);\n}\n\n.dfmp-btn-badge.show {\n  display: inline-block;\n}\n\n.dfmp-update-dot {\n  display: none;\n  position: absolute;\n  top: 4px;\n  right: 4px;\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: #f97316;\n  box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.28);\n}\n\n.dfmp-update-dot.show {\n  display: block;\n  animation: dfmp-pulse 1.8s infinite;\n}\n\n@keyframes dfmp-pulse {\n  0%, 100% { box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.32); }\n  50% { box-shadow: 0 0 0 5px rgba(249, 115, 22, 0.06); }\n}\n\n/* ===== Overflow Tool Grid Popover (scales cleanly to 10+ plugins!) ===== */\n.dfmp-popover {\n  position: fixed;\n  z-index: 99996;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  width: 268px;\n  max-height: 62vh;\n  border-radius: 12px;\n  background: var(--dfmp-glass-strong);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(14px);\n  -webkit-backdrop-filter: blur(14px);\n  overflow: hidden;\n  user-select: none;\n}\n\n.dfmp-popover.open {\n  display: flex;\n}\n\n.dfmp-pop-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 8px 11px;\n  border-bottom: 1px solid var(--dfmp-glass-border);\n  font-size: 11.5px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n\n.dfmp-pop-body {\n  padding: 8px;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.dfmp-pop-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 7px 9px;\n  border-radius: 8px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--dfmp-ink);\n  font-size: 12px;\n  font-family: inherit;\n  cursor: pointer;\n  text-align: left;\n  width: 100%;\n  transition: background 0.14s, border-color 0.14s;\n}\n\n.dfmp-pop-item:hover {\n  background: var(--dfmp-hover);\n}\n\n.dfmp-pop-item.active {\n  background: var(--dfmp-accent-soft);\n  border-color: rgba(37, 99, 235, 0.28);\n  color: var(--dfmp-accent);\n  font-weight: 600;\n}\n\n.dfmp-pop-item-left {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n\n.dfmp-pop-item-left svg {\n  width: 14px;\n  height: 14px;\n  flex: 0 0 auto;\n}\n\n.dfmp-pop-kbd {\n  font-family: var(--dfmp-mono);\n  font-size: 10px;\n  padding: 1px 5px;\n  border-radius: 4px;\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-pop-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 7px 10px;\n  border-top: 1px solid var(--dfmp-glass-border);\n  font-size: 11px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-pop-link {\n  border: none;\n  background: transparent;\n  color: var(--dfmp-accent);\n  font-size: 11.5px;\n  font-weight: 600;\n  cursor: pointer;\n  font-family: inherit;\n  padding: 2px 4px;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.dfmp-ico {\n  width: 14px;\n  height: 14px;\n  flex: 0 0 auto;\n  display: inline-block;\n  vertical-align: middle;\n}\n.dfmp-ico-sm { width: 12px; height: 12px; }\n.dfmp-ico-xs { width: 10px; height: 10px; }\n\n.dfmp-pop-link:hover {\n  text-decoration: underline;\n}\n\n/* ===== Quick Command Palette (Alt + K — zero permanent footprint!) ===== */\n.dfmp-cmd-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 99998;\n  display: none;\n  align-items: flex-start;\n  justify-content: center;\n  padding-top: 14vh;\n  background: rgba(15, 23, 42, 0.26);\n  backdrop-filter: blur(2px);\n  pointer-events: auto;\n}\n\n.dfmp-cmd-backdrop.open {\n  display: flex;\n}\n\n.dfmp-cmd-box {\n  width: 440px;\n  max-width: 92vw;\n  border-radius: 12px;\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  border: 1px solid var(--dfmp-border-strong);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  overflow: hidden;\n  display: flex;\n  flex-direction: column;\n}\n\n.dfmp-cmd-input-wrap {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 12px;\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-cmd-input {\n  flex: 1;\n  border: none;\n  outline: none;\n  font-size: 13px;\n  color: var(--dfmp-ink);\n  background: transparent;\n  font-family: inherit;\n}\n\n.dfmp-cmd-list {\n  max-height: 300px;\n  overflow-y: auto;\n  padding: 6px;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.dfmp-cmd-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 8px 10px;\n  border-radius: 7px;\n  cursor: pointer;\n  font-size: 12.5px;\n  color: var(--dfmp-ink);\n}\n\n.dfmp-cmd-row:hover,\n.dfmp-cmd-row.selected {\n  background: var(--dfmp-accent-soft);\n  color: var(--dfmp-accent);\n}\n\n.dfmp-cmd-foot {\n  padding: 6px 12px;\n  background: var(--dfmp-surface-2);\n  border-top: 1px solid var(--dfmp-border-light);\n  font-size: 11px;\n  color: var(--dfmp-ink-2);\n  display: flex;\n  justify-content: space-between;\n}\n\n/* ===== Unified Right Side Panel Slot (syncs with light/dark glass theme) ===== */\n.dfmp-side-slot {\n  position: fixed;\n  top: 56px;\n  right: 54px;\n  width: 368px;\n  max-width: calc(100vw - 72px);\n  max-height: calc(100vh - 80px);\n  z-index: 99993;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  border-radius: 12px;\n  background: var(--dfmp-glass-strong);\n  color: var(--dfmp-ink);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  overflow: hidden;\n}\n\n.dfmp-side-slot.open {\n  display: flex;\n}\n\n.dfmp-side-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 10px 12px;\n  background: var(--dfmp-surface-2);\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-side-title {\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dfmp-side-body {\n  flex: 1 1 auto;\n  overflow-y: auto;\n  padding: 10px 12px;\n}\n\n/* ===== High-Visibility Toast (Below ERP 2D/3D Bar, Inverted Contrast, Unmissable!) ===== */\n.dfmp-toast {\n  position: fixed;\n  top: 158px;\n  left: 50%;\n  transform: translateX(-50%) translateY(-10px) scale(0.94);\n  z-index: 99999;\n  pointer-events: none;\n  opacity: 0;\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  min-height: 44px;\n  padding: 11px 20px;\n  border-radius: 12px;\n  background: var(--dfmp-toast-bg);\n  border: 1px solid var(--dfmp-toast-border);\n  color: var(--dfmp-toast-ink);\n  font-size: 14px;\n  font-weight: 600;\n  line-height: 1.45;\n  letter-spacing: 0.01em;\n  box-shadow: var(--dfmp-toast-shadow);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);\n  max-width: min(560px, 86vw);\n  white-space: normal;\n  word-break: break-word;\n}\n\n.dfmp-toast.show {\n  opacity: 1;\n  transform: translateX(-50%) translateY(0) scale(1);\n}\n\n.dfmp-toast-ico {\n  width: 18px;\n  height: 18px;\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n.dfmp-toast-ico svg { width: 18px; height: 18px; }\n.dfmp-toast-ico.is-ok { color: #34d399; }\n.dfmp-toast-ico.is-warn { color: #fbbf24; }\n.dfmp-toast-ico.is-info { color: #60a5fa; }\n#dfm-platform-root.theme-dark .dfmp-toast-ico.is-ok { color: #059669; }\n#dfm-platform-root.theme-dark .dfmp-toast-ico.is-warn { color: #d97706; }\n#dfm-platform-root.theme-dark .dfmp-toast-ico.is-info { color: #2563eb; }\n\n/* ===== Update Prompt Card (Bottom-Right, syncs with theme) ===== */\n.dfmp-update-card {\n  position: fixed;\n  right: 18px;\n  bottom: 18px;\n  width: 342px;\n  max-width: calc(100vw - 32px);\n  z-index: 99997;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  gap: 8px;\n  padding: 12px 14px;\n  border-radius: 12px;\n  background: var(--dfmp-glass-strong);\n  color: var(--dfmp-ink);\n  border: 1px solid var(--dfmp-tag-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  animation: dfmp-slide-up 0.2s ease;\n}\n\n.dfmp-update-card.open {\n  display: flex;\n}\n\n@keyframes dfmp-slide-up {\n  from { opacity: 0; transform: translateY(12px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n\n.dfmp-uc-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.dfmp-uc-title {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n\n.dfmp-uc-ver {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 7px;\n  border-radius: 99px;\n  background: rgba(234, 88, 12, 0.14);\n  border: 1px solid rgba(251, 146, 60, 0.45);\n  color: #ea580c;\n  font-family: var(--dfmp-mono);\n  font-size: 10.5px;\n  font-weight: 700;\n}\n\n.dfmp-uc-changelog {\n  font-size: 12px;\n  color: var(--dfmp-ink);\n  line-height: 1.5;\n  background: var(--dfmp-surface-2);\n  border: 1px solid var(--dfmp-border-light);\n  border-radius: 8px;\n  padding: 8px 10px;\n  max-height: 136px;\n  overflow-y: auto;\n}\n\n.dfmp-uc-change-item {\n  margin-top: 4px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n  display: flex;\n  align-items: baseline;\n  gap: 5px;\n}\n\n.dfmp-uc-badge-add {\n  padding: 0 5px;\n  border-radius: 4px;\n  background: rgba(16, 185, 129, 0.15);\n  color: var(--dfmp-ok);\n  font-size: 10.5px;\n  font-weight: 700;\n  flex: 0 0 auto;\n}\n\n.dfmp-uc-badge-upd {\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dfmp-tag-bg);\n  color: var(--dfmp-tag-ink);\n  font-size: 10.5px;\n  font-weight: 700;\n  flex: 0 0 auto;\n}\n\n.dfmp-uc-actions {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 6px;\n}\n\n.dfmp-uc-link-btn {\n  margin-right: auto;\n  border: none;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 11.5px;\n  cursor: pointer;\n  padding: 2px 4px;\n  font-family: inherit;\n}\n\n.dfmp-uc-link-btn:hover {\n  color: var(--dfmp-ink);\n  text-decoration: underline;\n}\n\n/* ===== Platform Manager & Marketplace Modal ===== */\n.dfmp-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 99998;\n  display: none;\n  align-items: center;\n  justify-content: center;\n  background: rgba(15, 23, 42, 0.38);\n  backdrop-filter: blur(3px);\n  pointer-events: auto;\n}\n\n.dfmp-modal-backdrop.open {\n  display: flex;\n}\n\n.dfmp-modal {\n  position: relative;\n  width: 600px;\n  max-width: 92vw;\n  max-height: 76vh;\n  display: flex;\n  flex-direction: column;\n  border-radius: 13px;\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  border: 1px solid var(--dfmp-border-light);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  overflow: hidden;\n}\n\n.dfmp-modal-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 8px 12px;\n  min-height: 42px;\n  background: var(--dfmp-surface);\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-modal-title {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n\n/* Compact 2-item segmented switcher inside modal header (low entropy!) */\n.dfmp-seg-nav {\n  display: inline-flex;\n  align-items: center;\n  padding: 2px;\n  border-radius: 8px;\n  background: var(--dfmp-surface-subtle);\n  border: 1px solid var(--dfmp-border-light);\n  gap: 2px;\n}\n\n.dfmp-seg-btn {\n  height: 24px;\n  padding: 0 9px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 11.5px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  transition: background 0.14s, color 0.14s, box-shadow 0.14s;\n}\n\n.dfmp-seg-btn:hover { color: var(--dfmp-ink); }\n.dfmp-seg-btn.active {\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.10);\n}\n\n.dfmp-seg-cnt {\n  font-family: var(--dfmp-mono);\n  font-size: 10px;\n  opacity: 0.65;\n}\n.dfmp-seg-cnt.warn { color: #ea580c; opacity: 1; font-weight: 700; }\n\n.dfmp-head-actions {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  position: relative;\n}\n\n.dfmp-head-ico-btn {\n  position: relative;\n  width: 26px;\n  height: 26px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  transition: background 0.14s, color 0.14s;\n}\n.dfmp-head-ico-btn:hover,\n.dfmp-head-ico-btn.active {\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink);\n}\n.dfmp-head-ico-btn svg { width: 14px; height: 14px; }\n\n/* Secondary Menu Dropdown (mounted on root with position:fixed so never clipped by modal overflow!) */\n.dfmp-mgr-menu {\n  position: fixed;\n  z-index: 99999;\n  pointer-events: auto;\n  width: 204px;\n  padding: 4px;\n  border-radius: 10px;\n  background: var(--dfmp-surface);\n  border: 1px solid var(--dfmp-border-strong);\n  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.16), 0 3px 8px rgba(0, 0, 0, 0.08);\n  display: none;\n  flex-direction: column;\n  gap: 1px;\n  user-select: none;\n}\n#dfm-platform-root.theme-dark .dfmp-mgr-menu {\n  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.65);\n}\n.dfmp-mgr-menu.open { display: flex; }\n\n.dfmp-menu-item {\n  width: 100%;\n  height: 28px;\n  padding: 0 8px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dfmp-ink);\n  font-size: 11.5px;\n  font-family: inherit;\n  cursor: pointer;\n  text-decoration: none;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  text-align: left;\n  transition: background 0.12s;\n}\n.dfmp-menu-item:hover { background: var(--dfmp-hover); }\n.dfmp-menu-item-l { display: inline-flex; align-items: center; gap: 7px; }\n.dfmp-menu-sep { height: 1px; background: var(--dfmp-border-light); margin: 3px 4px; }\n.dfmp-menu-meta {\n  padding: 3px 8px;\n  font-size: 10px;\n  color: var(--dfmp-ink-3);\n  line-height: 1.4;\n  font-family: var(--dfmp-mono);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.dfmp-menu-meta.ok { color: var(--dfmp-ok); }\n.dfmp-menu-meta.err { color: var(--dfmp-danger); }\n\n/* Collapsible Search & Filter Strip (hidden by default so first page stays serene!) */\n.dfmp-search-drawer {\n  display: none;\n  flex-direction: column;\n  gap: 7px;\n  padding-bottom: 4px;\n}\n.dfmp-search-drawer.open { display: flex; }\n\n.dfmp-tag {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 7px;\n  border-radius: 99px;\n  font-size: 11px;\n  font-weight: 600;\n  background: var(--dfmp-tag-bg);\n  color: var(--dfmp-tag-ink);\n  border: 1px solid var(--dfmp-tag-border);\n}\n\n.dfmp-close-btn {\n  width: 26px;\n  height: 26px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 14px;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.dfmp-close-btn:hover {\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink);\n}\n\n.dfmp-tabs {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 0 16px;\n  background: var(--dfmp-surface-2);\n  border-bottom: 1px solid var(--dfmp-border-light);\n}\n\n.dfmp-tab-btn {\n  height: 36px;\n  padding: 0 12px;\n  border: none;\n  border-bottom: 2px solid transparent;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 12.5px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dfmp-tab-btn:hover { color: var(--dfmp-ink); }\n.dfmp-tab-btn.active { color: var(--dfmp-accent); border-bottom-color: var(--dfmp-accent); }\n\n.dfmp-tab-count {\n  padding: 0 6px;\n  height: 17px;\n  line-height: 17px;\n  border-radius: 99px;\n  background: var(--dfmp-hover);\n  color: var(--dfmp-ink-2);\n  font-size: 10.5px;\n  font-family: var(--dfmp-mono);\n  font-weight: 700;\n}\n\n.dfmp-tab-btn.active .dfmp-tab-count { background: var(--dfmp-tag-bg); color: var(--dfmp-tag-ink); }\n.dfmp-tab-count.warn { background: rgba(234, 88, 12, 0.16); color: #ea580c; }\n\n.dfmp-modal-body {\n  padding: 14px 16px;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.dfmp-tab-pane { display: none; flex-direction: column; gap: 12px; }\n.dfmp-tab-pane.active { display: flex; }\n\n.dfmp-section-title {\n  font-size: 12px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  margin-bottom: 6px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\n.dfmp-module-list { display: flex; flex-direction: column; gap: 8px; }\n\n.dfmp-module-item {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 10px 12px;\n  border-radius: 9px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-card);\n}\n\n.dfmp-module-name {\n  font-size: 13px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: wrap;\n}\n\n.dfmp-module-ver {\n  font-family: var(--dfmp-mono);\n  font-size: 11px;\n  color: var(--dfmp-ink-2);\n  font-weight: 500;\n}\n\n.dfmp-module-desc {\n  margin-top: 3px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-pin-btn {\n  width: 26px;\n  height: 26px;\n  border-radius: 6px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-2);\n  color: var(--dfmp-ink-3);\n  cursor: pointer;\n  font-size: 12px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.dfmp-pin-btn:hover { border-color: #fbbf24; color: #d97706; }\n.dfmp-pin-btn.pinned { background: rgba(251, 191, 36, 0.16); border-color: rgba(251, 191, 36, 0.55); color: #f59e0b; }\n\n.dfmp-switch {\n  position: relative;\n  display: inline-block;\n  width: 36px;\n  height: 20px;\n  flex: 0 0 auto;\n}\n\n.dfmp-switch input { opacity: 0; width: 0; height: 0; }\n.dfmp-switch-slider {\n  position: absolute;\n  inset: 0;\n  cursor: pointer;\n  background: var(--dfmp-border-strong);\n  border-radius: 99px;\n  transition: background 0.18s;\n}\n.dfmp-switch-slider::before {\n  content: \"\";\n  position: absolute;\n  width: 14px;\n  height: 14px;\n  left: 3px;\n  top: 3px;\n  border-radius: 50%;\n  background: #ffffff;\n  transition: transform 0.18s;\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);\n}\n.dfmp-switch input:checked + .dfmp-switch-slider { background: var(--dfmp-accent-solid); }\n.dfmp-switch input:checked + .dfmp-switch-slider::before { transform: translateX(16px); }\n\n.dfmp-update-box {\n  padding: 11px 12px;\n  border-radius: 9px;\n  background: var(--dfmp-surface-2);\n  border: 1px solid var(--dfmp-border-light);\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.dfmp-input-row { display: flex; gap: 6px; }\n.dfmp-input {\n  flex: 1 1 auto;\n  height: 30px;\n  padding: 0 10px;\n  border: 1px solid var(--dfmp-border-strong);\n  border-radius: 7px;\n  background: var(--dfmp-input-bg);\n  color: var(--dfmp-ink);\n  font-size: 12px;\n  font-family: var(--dfmp-mono);\n  outline: none;\n}\n.dfmp-input:focus { border-color: var(--dfmp-accent); box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.14); }\n\n.dfmp-btn {\n  height: 30px;\n  padding: 0 11px;\n  border-radius: 7px;\n  border: 1px solid var(--dfmp-border-strong);\n  background: var(--dfmp-btn-bg);\n  color: var(--dfmp-ink);\n  font-size: 12px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n}\n.dfmp-btn:hover { background: var(--dfmp-btn-hover); border-color: var(--dfmp-ink-3); }\n.dfmp-btn.primary { background: var(--dfmp-accent-solid); border-color: var(--dfmp-accent-solid); color: #ffffff; }\n.dfmp-btn.primary:hover { background: var(--dfmp-accent-hover); }\n.dfmp-btn.installed { color: var(--dfmp-ok); border-color: rgba(16, 185, 129, 0.38); background: rgba(16, 185, 129, 0.12); cursor: default; }\n.dfmp-btn.warn { background: #ea580c; border-color: #ea580c; color: #ffffff; }\n.dfmp-btn.warn:hover { background: #c2410c; }\n.dfmp-btn.danger-outline { color: #ef4444; border-color: rgba(239, 68, 68, 0.35); background: rgba(239, 68, 68, 0.08); }\n.dfmp-btn.danger-outline:hover { background: rgba(239, 68, 68, 0.16); border-color: #f87171; }\n\n.dfmp-update-msg { font-size: 11.5px; color: var(--dfmp-ink-2); min-height: 16px; }\n.dfmp-update-msg.ok { color: #10b981; }\n.dfmp-update-msg.err { color: #ef4444; }\n\n.dfmp-mgr-update-banner {\n  display: none;\n  padding: 9px 11px;\n  border-radius: 8px;\n  background: rgba(234, 88, 12, 0.12);\n  border: 1px solid rgba(251, 146, 60, 0.45);\n  color: #ea580c;\n  font-size: 12px;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n.dfmp-mgr-update-banner.show { display: flex; }\n\n.dfmp-modal-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 9px 16px;\n  background: var(--dfmp-surface-2);\n  border-top: 1px solid var(--dfmp-border-light);\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-market-toolbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n.dfmp-cat-pills { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }\n.dfmp-cat-pill {\n  height: 24px;\n  padding: 0 9px;\n  border-radius: 99px;\n  border: 1px solid var(--dfmp-border-strong);\n  background: var(--dfmp-btn-bg);\n  color: var(--dfmp-ink-2);\n  font-size: 11.5px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n}\n.dfmp-cat-pill:hover { border-color: #93c5fd; color: var(--dfmp-accent); }\n.dfmp-cat-pill.active { background: var(--dfmp-accent-solid); border-color: var(--dfmp-accent-solid); color: #ffffff; }\n\n.dfmp-market-card {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 11px 13px;\n  border-radius: 10px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-card);\n  transition: border-color 0.15s, box-shadow 0.15s;\n}\n.dfmp-market-card:hover { border-color: #60a5fa; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.10); }\n.dfmp-mc-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }\n.dfmp-mc-title-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n.dfmp-mc-title { font-size: 13.5px; font-weight: 700; color: var(--dfmp-ink); }\n.dfmp-mc-cat { padding: 1px 6px; border-radius: 4px; background: var(--dfmp-surface-subtle); color: var(--dfmp-ink-2); font-size: 10.5px; font-weight: 600; }\n.dfmp-mc-desc { font-size: 12px; color: var(--dfmp-ink-2); line-height: 1.5; }\n.dfmp-mc-changelog { padding: 6px 9px; border-radius: 6px; background: rgba(234, 88, 12, 0.12); border: 1px solid rgba(251, 146, 60, 0.42); color: #ea580c; font-size: 11.5px; }\n.dfmp-mc-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex-wrap: wrap;\n  padding-top: 6px;\n  border-top: 1px dashed var(--dfmp-border-light);\n  font-size: 11px;\n  color: var(--dfmp-ink-2);\n}\n.dfmp-mc-tags { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; }\n.dfmp-mc-tag { padding: 1px 6px; border-radius: 4px; background: var(--dfmp-surface-subtle); border: 1px solid var(--dfmp-border-light); color: var(--dfmp-ink-2); font-size: 10.5px; }\n.dfmp-mc-actions { display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto; }\n.dfmp-wiki-link { color: var(--dfmp-accent); text-decoration: none; font-size: 11.5px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }\n.dfmp-wiki-link:hover { text-decoration: underline; }\n.dfmp-empty-state {\n  padding: 28px 16px;\n  text-align: center;\n  color: var(--dfmp-ink-2);\n  font-size: 12.5px;\n  background: var(--dfmp-surface-2);\n  border: 1px dashed var(--dfmp-border-strong);\n  border-radius: 10px;\n}\n\n/* ===== 3D Trophy Showcase Wall Marketplace — Compact Minimalist Gallery (v2.2.0) ===== */\n.dfmp-trophy-wall {\n  position: relative;\n  border-radius: 10px;\n  padding: 20px 14px 18px;\n  min-height: 210px;\n  background: linear-gradient(180deg, #ffffff 0%, #f8f8f7 100%);\n  overflow: hidden;\n}\n\n#dfm-platform-root.theme-dark .dfmp-trophy-wall {\n  background: linear-gradient(180deg, #14161b 0%, #0e1014 100%);\n}\n\n.dfmp-trophy-grid {\n  position: relative;\n  z-index: 1;\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(166px, 1fr));\n  gap: 18px 12px;\n}\n\n.dfmp-trophy-slot {\n  --ped-depth: 44px;\n  --ped-thickness: 15px;\n  --ped-top: linear-gradient(180deg, #ebebea 0%, #f9f9f8 52%, #ffffff 100%);\n  --ped-front: linear-gradient(180deg, #f7f7f6 0%, #eaeae8 100%);\n  --ped-side: #dedede;\n  --ped-border: rgba(0, 0, 0, 0.09);\n  --ped-accent: #111113;\n  --ped-glow: rgba(0, 0, 0, 0.08);\n  --ped-ink: #111113;\n  position: relative;\n  height: 168px;\n  border-radius: 10px;\n  cursor: pointer;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: flex-start;\n  padding: 12px 4px 4px;\n  outline: none;\n  user-select: none;\n}\n\n.dfmp-trophy-spotlight {\n  position: absolute;\n  top: 2px;\n  left: 50%;\n  transform: translateX(-50%);\n  width: 130px;\n  height: 76px;\n  border-radius: 50%;\n  background: radial-gradient(ellipse at 50% 35%, rgba(0, 0, 0, 0.03) 0%, transparent 72%);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 0.24s ease;\n}\n\n.dfmp-trophy-slot:hover .dfmp-trophy-spotlight,\n.dfmp-trophy-slot:focus-visible .dfmp-trophy-spotlight {\n  opacity: 1;\n}\n\n.dfmp-trophy-hero {\n  position: relative;\n  z-index: 3;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  margin-top: 4px;\n  margin-bottom: -14px;\n  transform: translateY(0);\n  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.dfmp-trophy-slot:hover .dfmp-trophy-hero,\n.dfmp-trophy-slot:focus-visible .dfmp-trophy-hero {\n  transform: translateY(-6px);\n}\n\n.dfmp-trophy-emblem {\n  width: 48px;\n  height: 50px;\n  border-radius: 13px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: linear-gradient(180deg, #ffffff 0%, #f3f3f1 100%);\n  border: 1px solid rgba(0, 0, 0, 0.10);\n  color: var(--ped-accent);\n  box-shadow:\n    0 9px 18px rgba(0, 0, 0, 0.13),\n    0 2px 4px rgba(0, 0, 0, 0.08),\n    inset 0 1px 0 rgba(255, 255, 255, 0.95);\n}\n\n#dfm-platform-root.theme-dark .dfmp-trophy-emblem {\n  background: linear-gradient(180deg, #272a32 0%, #1b1e25 100%);\n  border-color: rgba(255, 255, 255, 0.12);\n  box-shadow:\n    0 12px 22px rgba(0, 0, 0, 0.65),\n    0 3px 6px rgba(0, 0, 0, 0.45),\n    inset 0 1px 0 rgba(255, 255, 255, 0.12);\n}\n\n.dfmp-trophy-emblem svg {\n  width: 21px;\n  height: 21px;\n}\n\n.dfmp-trophy-contact-shadow {\n  width: 44px;\n  height: 7px;\n  margin-top: 3px;\n  border-radius: 50%;\n  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.09) 52%, transparent 74%);\n  transition: transform 0.28s ease, opacity 0.28s ease;\n}\n\n.dfmp-trophy-slot:hover .dfmp-trophy-contact-shadow {\n  transform: scale(0.84);\n  opacity: 0.52;\n}\n\n/* Compact 1-Point Perspective White Architectural Shelf */\n.dfmp-ped-scene {\n  position: relative;\n  width: 156px;\n  height: 46px;\n  perspective: 360px;\n  display: flex;\n  align-items: flex-end;\n  justify-content: center;\n  z-index: 2;\n}\n\n.dfmp-ped-wall-shadow {\n  position: absolute;\n  left: 8px;\n  right: 8px;\n  bottom: -14px;\n  height: 22px;\n  border-radius: 50%;\n  background: radial-gradient(ellipse at 50% 25%, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.12) 48%, transparent 76%);\n  filter: blur(7px);\n  pointer-events: none;\n  transition: transform 0.28s ease, opacity 0.28s ease;\n}\n\n.dfmp-trophy-slot:hover .dfmp-ped-wall-shadow {\n  transform: translateY(4px) scaleX(1.06);\n  opacity: 0.96;\n}\n\n.dfmp-ped-box {\n  position: relative;\n  width: 156px;\n  height: var(--ped-thickness);\n  transform-style: preserve-3d;\n  transform: rotateX(-24deg) rotateY(0deg) translateZ(0px);\n  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.dfmp-trophy-slot:hover .dfmp-ped-box,\n.dfmp-trophy-slot:focus-visible .dfmp-ped-box {\n  transform: rotateX(-20deg) rotateY(0deg) translateZ(9px);\n}\n\n.dfmp-ped-face {\n  position: absolute;\n  left: 0;\n  top: 0;\n  backface-visibility: hidden;\n  border: 1px solid var(--ped-border);\n  box-sizing: border-box;\n}\n\n.dfmp-ped-top {\n  width: 156px;\n  height: var(--ped-depth);\n  top: calc(var(--ped-depth) / -2);\n  background: var(--ped-top);\n  transform: rotateX(90deg);\n  border-radius: 2px;\n  overflow: hidden;\n  box-shadow: inset 0 5px 10px rgba(0, 0, 0, 0.05), inset 0 -1px 0 rgba(255, 255, 255, 0.98);\n}\n\n.dfmp-ped-front {\n  width: 156px;\n  height: var(--ped-thickness);\n  background: var(--ped-front);\n  transform: translateZ(calc(var(--ped-depth) / 2));\n  border-radius: 2px;\n  overflow: hidden;\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.95),\n    0 7px 14px rgba(0, 0, 0, 0.14),\n    0 2px 4px rgba(0, 0, 0, 0.08);\n}\n\n#dfm-platform-root.theme-dark .dfmp-ped-front {\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.16),\n    0 10px 18px rgba(0, 0, 0, 0.65),\n    0 3px 6px rgba(0, 0, 0, 0.48);\n}\n\n.dfmp-ped-left {\n  width: var(--ped-depth);\n  height: var(--ped-thickness);\n  left: calc(var(--ped-depth) / -2);\n  background: var(--ped-side);\n  transform: rotateY(-90deg);\n  filter: brightness(0.95);\n}\n\n.dfmp-ped-right {\n  width: var(--ped-depth);\n  height: var(--ped-thickness);\n  left: calc(156px - var(--ped-depth) / 2);\n  background: var(--ped-side);\n  transform: rotateY(90deg);\n  filter: brightness(0.86);\n}\n\n.dfmp-ped-bottom {\n  width: 156px;\n  height: var(--ped-depth);\n  top: calc(var(--ped-thickness) - var(--ped-depth) / 2);\n  background: var(--ped-side);\n  transform: rotateX(-90deg);\n  filter: brightness(0.68);\n}\n\n/* First-screen minimalist caption: ONLY Plugin Name + quiet status dot (zero noise!) */\n.dfmp-ped-caption {\n  position: relative;\n  z-index: 3;\n  margin-top: 15px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  text-align: center;\n}\n\n/* Backwards-compatible vertical fallback if an older v2.1.0 loader hot-injects CSS before F5 */\n.dfmp-ped-caption:has(.dfmp-ped-serial),\n.dfmp-ped-caption:has(.dfmp-ped-ver) {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.dfmp-ped-serial {\n  font-family: var(--dfmp-mono);\n  font-size: 9.5px;\n  letter-spacing: 0.08em;\n  color: var(--dfmp-ink-3);\n  text-transform: uppercase;\n}\n.dfmp-ped-ver {\n  font-family: var(--dfmp-mono);\n  font-size: 10px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-ped-dot {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  flex: 0 0 auto;\n  background: var(--dfmp-ok);\n}\n.dfmp-ped-dot.upd { background: #ea580c; }\n\n.dfmp-ped-name {\n  font-size: 12.5px;\n  font-weight: 600;\n  line-height: 1.25;\n  color: var(--dfmp-ink);\n  max-width: 154px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n/* Subtle Monochrome Surface Micro-Patterns on Top Plane */\n.dfmp-ped-box.pat-grid .dfmp-ped-top::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background-image:\n    linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px),\n    linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px);\n  background-size: 14px 14px;\n}\n\n.dfmp-ped-box.pat-stripes .dfmp-ped-top::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background: repeating-linear-gradient(\n    -45deg,\n    rgba(0, 0, 0, 0.04),\n    rgba(0, 0, 0, 0.04) 4px,\n    transparent 4px,\n    transparent 11px\n  );\n}\n\n.dfmp-ped-box.pat-circuit .dfmp-ped-top::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background-image:\n    radial-gradient(circle at 22% 50%, rgba(0, 0, 0, 0.14) 1.5px, transparent 2px),\n    radial-gradient(circle at 78% 50%, rgba(0, 0, 0, 0.14) 1.5px, transparent 2px),\n    linear-gradient(90deg, transparent 22%, rgba(0, 0, 0, 0.08) 22%, rgba(0, 0, 0, 0.08) 78%, transparent 78%);\n  background-size: 100% 100%, 100% 100%, 100% 1px;\n  background-repeat: no-repeat;\n  background-position: center;\n}\n\n.dfmp-ped-box.pat-bevel .dfmp-ped-top::after {\n  content: \"\";\n  position: absolute;\n  inset: 4px;\n  border: 1px solid rgba(0, 0, 0, 0.06);\n  pointer-events: none;\n}\n\n#dfm-platform-root.theme-dark .dfmp-ped-box.pat-grid .dfmp-ped-top::after {\n  background-image:\n    linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px),\n    linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);\n}\n#dfm-platform-root.theme-dark .dfmp-ped-box.pat-stripes .dfmp-ped-top::after {\n  background: repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.06) 4px, transparent 4px, transparent 11px);\n}\n#dfm-platform-root.theme-dark .dfmp-ped-box.pat-circuit .dfmp-ped-top::after {\n  background-image:\n    radial-gradient(circle at 22% 50%, rgba(255, 255, 255, 0.22) 1.5px, transparent 2px),\n    radial-gradient(circle at 78% 50%, rgba(255, 255, 255, 0.22) 1.5px, transparent 2px),\n    linear-gradient(90deg, transparent 22%, rgba(255, 255, 255, 0.14) 22%, rgba(255, 255, 255, 0.14) 78%, transparent 78%);\n}\n#dfm-platform-root.theme-dark .dfmp-ped-box.pat-bevel .dfmp-ped-top::after {\n  border-color: rgba(255, 255, 255, 0.10);\n}\n\n/* Monochrome Editorial Override inside Marketplace Modal (removes Bootstrap blue clash!) */\n.dfmp-market-modal .dfmp-tab-btn.active {\n  color: var(--dfmp-ink);\n  border-bottom-color: var(--dfmp-ink);\n}\n.dfmp-market-modal .dfmp-tab-btn.active .dfmp-tab-count {\n  background: var(--dfmp-ink);\n  color: var(--dfmp-surface);\n}\n.dfmp-market-modal .dfmp-cat-pill.active {\n  background: var(--dfmp-ink);\n  border-color: var(--dfmp-ink);\n  color: var(--dfmp-surface);\n}\n.dfmp-market-modal .dfmp-btn.primary {\n  background: var(--dfmp-ink);\n  border-color: var(--dfmp-ink);\n  color: var(--dfmp-surface);\n}\n.dfmp-market-modal .dfmp-btn.primary:hover {\n  opacity: 0.88;\n}\n.dfmp-market-modal .dfmp-tag {\n  background: var(--dfmp-surface-subtle);\n  color: var(--dfmp-ink-2);\n  border-color: var(--dfmp-border-light);\n}\n.dfmp-market-modal .dfmp-wiki-link {\n  color: var(--dfmp-ink);\n}\n\n/* ===== Floating Hover Detail Panel (Crisp White + Black Shadow) ===== */\n.dfmp-hover-panel {\n  position: fixed;\n  z-index: 99999;\n  width: 300px;\n  max-width: calc(100vw - 24px);\n  padding: 13px 14px;\n  border-radius: 12px;\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  border: 1px solid rgba(0, 0, 0, 0.12);\n  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.18), 0 4px 12px rgba(0, 0, 0, 0.10);\n  pointer-events: none;\n  opacity: 0;\n  transform: translateY(6px) scale(0.98);\n  transition: opacity 0.16s ease, transform 0.16s ease;\n  display: none;\n  flex-direction: column;\n  gap: 8px;\n}\n\n#dfm-platform-root.theme-dark .dfmp-hover-panel {\n  border-color: rgba(255, 255, 255, 0.14);\n  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.65), 0 6px 14px rgba(0, 0, 0, 0.45);\n}\n\n.dfmp-hover-panel.open {\n  display: flex;\n  opacity: 1;\n  transform: translateY(0) scale(1);\n}\n\n.dfmp-hp-head {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n\n.dfmp-hp-ico {\n  width: 32px;\n  height: 32px;\n  border-radius: 8px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  background: var(--dfmp-surface-2);\n  border: 1px solid var(--dfmp-border-light);\n  color: var(--dfmp-ink);\n  flex: 0 0 auto;\n}\n.dfmp-hp-ico svg { width: 17px; height: 17px; }\n\n.dfmp-hp-title { font-size: 13px; font-weight: 700; color: var(--dfmp-ink); line-height: 1.25; }\n.dfmp-hp-meta { font-size: 11px; color: var(--dfmp-ink-2); display: flex; align-items: center; gap: 6px; margin-top: 2px; }\n.dfmp-hp-desc { font-size: 12px; color: var(--dfmp-ink-2); line-height: 1.5; }\n.dfmp-hp-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }\n.dfmp-hp-list li {\n  display: flex;\n  align-items: flex-start;\n  gap: 5px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink);\n  line-height: 1.4;\n}\n.dfmp-hp-list li svg { width: 12px; height: 12px; color: var(--dfmp-ink); opacity: 0.72; margin-top: 2px; flex: 0 0 auto; }\n.dfmp-hp-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding-top: 7px;\n  border-top: 1px dashed var(--dfmp-border-light);\n  font-size: 11px;\n  color: var(--dfmp-ink);\n  font-weight: 600;\n}\n\n/* ===== Dedicated Plugin Detail Page (opened on clicking a Trophy) ===== */\n.dfmp-detail-view {\n  display: none;\n  flex-direction: column;\n  gap: 14px;\n}\n.dfmp-detail-view.open { display: flex; }\n\n.dfmp-detail-topbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n}\n\n.dfmp-detail-hero {\n  display: grid;\n  grid-template-columns: 196px 1fr;\n  gap: 14px;\n  padding: 14px;\n  border-radius: 10px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface);\n  align-items: center;\n}\n\n@media (max-width: 600px) {\n  .dfmp-detail-hero { grid-template-columns: 1fr; }\n}\n\n.dfmp-detail-stage {\n  border-radius: 9px;\n  border: 1px solid rgba(0, 0, 0, 0.06);\n  background: linear-gradient(180deg, #ffffff 0%, #f6f6f5 100%);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 176px;\n  overflow: hidden;\n}\n\n#dfm-platform-root.theme-dark .dfmp-detail-stage {\n  border-color: rgba(255, 255, 255, 0.10);\n  background: linear-gradient(180deg, #151921 0%, #0d1016 100%);\n  box-shadow: inset 0 8px 22px rgba(0, 0, 0, 0.55);\n}\n\n.dfmp-detail-info {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  min-width: 0;\n}\n\n.dfmp-detail-title-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.dfmp-detail-title { font-size: 17px; font-weight: 800; color: var(--dfmp-ink); }\n.dfmp-detail-desc { font-size: 12.5px; color: var(--dfmp-ink-2); line-height: 1.6; }\n.dfmp-detail-meta-row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  flex-wrap: wrap;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n}\n\n.dfmp-detail-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  margin-top: 4px;\n}\n\n.dfmp-detail-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 12px;\n}\n\n@media (max-width: 680px) {\n  .dfmp-detail-grid { grid-template-columns: 1fr; }\n}\n\n.dfmp-detail-card {\n  padding: 12px 14px;\n  border-radius: 10px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-card);\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n\n.dfmp-detail-card-title {\n  font-size: 12.5px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dfmp-detail-bullets {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  font-size: 12px;\n  color: var(--dfmp-ink-2);\n  line-height: 1.5;\n}\n\n.dfmp-detail-bullets li {\n  display: flex;\n  align-items: flex-start;\n  gap: 6px;\n}\n\n.dfmp-detail-bullets li svg {\n  width: 13px;\n  height: 13px;\n  color: var(--dfmp-accent);\n  margin-top: 3px;\n  flex: 0 0 auto;\n}\n\n.dfmp-spec-kv {\n  display: grid;\n  grid-template-columns: auto 1fr;\n  gap: 4px 12px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink-2);\n}\n.dfmp-spec-kv b { color: var(--dfmp-ink); font-weight: 600; font-family: var(--dfmp-mono); }\n\n/* React-safe BOM LCSC code indicator (for bom-lcsc plugin, zero DOM child mutation!) */\n.dfmp-lcsc-cell {\n  cursor: pointer !important;\n  color: var(--dfmp-accent) !important;\n  font-weight: 600 !important;\n  position: relative;\n  transition: background 0.14s ease, color 0.14s ease;\n}\n.dfmp-lcsc-cell:hover {\n  background: var(--dfmp-accent-soft) !important;\n  text-decoration: underline;\n}\n.dfmp-lcsc-cell.dfmp-lcsc-copied {\n  background: rgba(16, 185, 129, 0.16) !important;\n  color: #059669 !important;\n}\n\n/* ===== Low-Profile Measure HUD & Records Card (100% synced with Light/Dark Glass Theme!) ===== */\n.dfmp-measure-svg {\n  position: fixed;\n  z-index: 99991;\n  pointer-events: none;\n  display: none;\n  overflow: hidden;\n  transform: translateZ(0);\n}\n.dfmp-measure-svg.open { display: block; }\n\n.dfmp-measure-hud {\n  position: fixed;\n  bottom: 14px;\n  left: 50%;\n  transform: translateX(-50%);\n  z-index: 99994;\n  pointer-events: auto;\n  display: none;\n  flex-wrap: nowrap;\n  align-items: center;\n  gap: 5px;\n  max-width: calc(100vw - 24px);\n  overflow: visible;\n  padding: 4px 8px;\n  border-radius: 9px;\n  background: var(--dfmp-glass-strong);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(12px) saturate(140%);\n  -webkit-backdrop-filter: blur(12px) saturate(140%);\n  color: var(--dfmp-ink);\n  font-size: 11px;\n  white-space: nowrap;\n  user-select: none;\n}\n.dfmp-measure-hud.open { display: flex; }\n\n.dfmp-m-mode-seg {\n  display: inline-flex;\n  align-items: center;\n  padding: 1.5px;\n  border-radius: 6px;\n  background: var(--dfmp-surface-subtle);\n  border: 1px solid var(--dfmp-border-light);\n  gap: 2px;\n  flex: 0 0 auto;\n}\n.dfmp-m-mode-btn {\n  height: 20px;\n  padding: 0 7px;\n  border: none;\n  border-radius: 4.5px;\n  background: transparent;\n  color: var(--dfmp-ink-2);\n  font-size: 10.5px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  transition: background 0.14s, color 0.14s;\n}\n.dfmp-m-mode-btn:hover { color: var(--dfmp-ink); background: var(--dfmp-hover); }\n.dfmp-m-mode-btn.mode-on {\n  background: var(--dfmp-accent);\n  color: #ffffff;\n  font-weight: 700;\n  box-shadow: 0 1px 3px rgba(37, 99, 235, 0.28);\n}\n\n.dfmp-m-title { font-weight: 700; color: #ea580c; display: inline-flex; align-items: center; gap: 5px; }\n#dfm-platform-root.theme-dark .dfmp-m-title { color: #fb923c; }\n.dfmp-m-swatch { width: 7px; height: 7px; border-radius: 50%; display: inline-block; border: 1.2px solid var(--dfmp-surface); box-shadow: 0 0 0 1px var(--dfmp-glass-border); }\n.dfmp-m-readout { font-family: var(--dfmp-mono); font-size: 11px; color: var(--dfmp-ink-2); white-space: nowrap; max-width: 44vw; overflow: hidden; text-overflow: ellipsis; }\n.dfmp-m-val { color: var(--dfmp-ink); font-weight: 700; }\n\n.dfmp-m-snap { display: none; padding: 1px 6px; border-radius: 4px; font-size: 10px; font-weight: 700; flex: 0 0 auto; }\n.dfmp-m-snap.show { display: inline-block; }\n.dfmp-m-snap.snap-h { background: rgba(16, 185, 129, 0.16); color: #059669; border: 1px solid rgba(16, 185, 129, 0.45); }\n.dfmp-m-snap.snap-v { background: rgba(14, 165, 233, 0.16); color: #0284c7; border: 1px solid rgba(14, 165, 233, 0.45); }\n.dfmp-m-snap.snap-d { background: rgba(168, 85, 247, 0.16); color: #7e22ce; border: 1px solid rgba(168, 85, 247, 0.45); }\n.dfmp-m-snap.snap-circle { background: rgba(6, 182, 212, 0.16); color: #0891b2; border: 1px solid rgba(6, 182, 212, 0.48); }\n.dfmp-m-snap.snap-pad { background: rgba(16, 185, 129, 0.18); color: #047857; border: 1px solid rgba(16, 185, 129, 0.50); }\n#dfm-platform-root.theme-dark .dfmp-m-snap.snap-h { color: #6ee7b7; }\n#dfm-platform-root.theme-dark .dfmp-m-snap.snap-v { color: #7dd3fc; }\n#dfm-platform-root.theme-dark .dfmp-m-snap.snap-d { color: #d8b4fe; }\n#dfm-platform-root.theme-dark .dfmp-m-snap.snap-circle { color: #67e8f9; }\n#dfm-platform-root.theme-dark .dfmp-m-snap.snap-pad { color: #6ee7b7; }\n\n.dfmp-m-snap-wrap { position: relative; display: inline-flex; align-items: center; flex: 0 0 auto; }\n.dfmp-m-snap-menu {\n  position: absolute;\n  bottom: calc(100% + 7px);\n  right: 0;\n  min-width: 192px;\n  padding: 6px;\n  border-radius: 9px;\n  background: var(--dfmp-glass-strong);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow-lg);\n  backdrop-filter: blur(14px) saturate(140%);\n  -webkit-backdrop-filter: blur(14px) saturate(140%);\n  display: none;\n  flex-direction: column;\n  gap: 2px;\n  z-index: 99999;\n}\n.dfmp-m-snap-menu.open { display: flex; }\n.dfmp-m-snap-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 5px 7px;\n  border-radius: 6px;\n  color: var(--dfmp-ink);\n  font-size: 11px;\n  cursor: pointer;\n  user-select: none;\n}\n.dfmp-m-snap-item:hover { background: var(--dfmp-hover); }\n.dfmp-m-snap-item input[type=\"checkbox\"] {\n  width: 13px;\n  height: 13px;\n  accent-color: #10b981;\n  margin: 0;\n  cursor: pointer;\n}\n.dfmp-m-snap-item-l { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; }\n.dfmp-m-snap-item-sub { font-size: 10px; color: var(--dfmp-ink-2); }\n.dfmp-m-snap-divider { height: 1px; background: var(--dfmp-border-light); margin: 3px 4px; }\n.dfmp-m-snap-slider-row {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  padding: 4px 7px 5px;\n  color: var(--dfmp-ink);\n  font-size: 11px;\n}\n.dfmp-m-snap-slider-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  font-weight: 600;\n}\n.dfmp-m-snap-slider-val {\n  font-family: var(--dfmp-mono);\n  font-size: 10.5px;\n  color: #059669;\n  font-weight: 700;\n}\n#dfm-platform-root.theme-dark .dfmp-m-snap-slider-val { color: #6ee7b7; }\n.dfmp-m-snap-slider-row input[type=\"range\"] {\n  width: 100%;\n  height: 4px;\n  accent-color: #10b981;\n  cursor: pointer;\n  margin: 1px 0 0;\n}\n\n#dfmp-mgr-engine-state { display: inline-flex; align-items: center; gap: 5px; }\n.dfmp-m-btn {\n  height: 21px;\n  padding: 0 6px;\n  border-radius: 5px;\n  border: 1px solid var(--dfmp-border-strong);\n  background: var(--dfmp-btn-bg);\n  color: var(--dfmp-ink);\n  font-size: 10.5px;\n  font-family: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 3px;\n}\n.dfmp-m-btn:hover { border-color: #60a5fa; color: var(--dfmp-accent); background: var(--dfmp-accent-soft); }\n.dfmp-m-btn.active { background: #10b981; border-color: #10b981; color: #ffffff; font-weight: 600; }\n.dfmp-m-btn.ruler-on { background: #2563eb; border-color: #3b82f6; color: #ffffff; font-weight: 600; }\n.dfmp-m-btn.danger:hover { background: rgba(239, 68, 68, 0.16); border-color: #f87171; color: #dc2626; }\n\n/* Compact measurement records card */\n.dfmp-measure-list-card {\n  position: fixed;\n  bottom: 52px;\n  left: 12px;\n  width: 248px;\n  max-height: 40vh;\n  z-index: 99993;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  border-radius: 10px;\n  background: var(--dfmp-glass-strong);\n  border: 1px solid var(--dfmp-glass-border);\n  box-shadow: var(--dfmp-glass-shadow);\n  backdrop-filter: blur(12px) saturate(140%);\n  -webkit-backdrop-filter: blur(12px) saturate(140%);\n  color: var(--dfmp-ink);\n  overflow: hidden;\n  user-select: none;\n  opacity: 0.80;\n  transition: opacity 0.18s ease, background 0.2s ease;\n}\n.dfmp-measure-list-card:hover { opacity: 1; }\n.dfmp-measure-list-card.open { display: flex; }\n\n.dfmp-ml-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 6px 9px;\n  background: var(--dfmp-surface-subtle);\n  border-bottom: 1px solid var(--dfmp-border-light);\n  font-size: 11px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n.dfmp-ml-head-actions { display: inline-flex; align-items: center; gap: 4px; }\n.dfmp-ml-body { overflow-y: auto; padding: 5px; display: flex; flex-direction: column; gap: 4px; }\n.dfmp-ml-body.collapsed { display: none; }\n.dfmp-ml-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  padding: 5px 7px;\n  border-radius: 6px;\n  background: var(--dfmp-surface-subtle);\n  border: 1px solid var(--dfmp-border-light);\n  transition: background 0.14s, border-color 0.14s;\n}\n.dfmp-ml-row:hover { background: var(--dfmp-hover); border-color: var(--dfmp-border-strong); }\n.dfmp-ml-left { display: flex; align-items: center; gap: 6px; min-width: 0; }\n.dfmp-ml-idx {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 22px;\n  height: 19px;\n  padding: 0 4px;\n  border-radius: 4px;\n  font-family: var(--dfmp-mono);\n  font-size: 10.5px;\n  font-weight: 700;\n  color: #ffffff;\n  flex: 0 0 auto;\n}\n.dfmp-ml-info { display: flex; flex-direction: column; min-width: 0; }\n.dfmp-ml-dist { font-family: var(--dfmp-mono); font-size: 12px; font-weight: 700; color: var(--dfmp-ink); white-space: nowrap; }\n.dfmp-ml-sub { font-family: var(--dfmp-mono); font-size: 10px; color: var(--dfmp-ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.dfmp-ml-ops { display: inline-flex; align-items: center; gap: 3px; flex: 0 0 auto; }\n.dfmp-ml-icon-btn {\n  width: 21px;\n  height: 21px;\n  border-radius: 4px;\n  border: 1px solid transparent;\n  background: var(--dfmp-surface-subtle);\n  color: var(--dfmp-ink-2);\n  font-size: 10.5px;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n.dfmp-ml-icon-btn:hover { background: var(--dfmp-accent-soft); color: var(--dfmp-accent); }\n.dfmp-ml-icon-btn.del:hover { background: rgba(239, 68, 68, 0.16); color: #ef4444; }\n\n/* ===== ERP Date Guard Native Left-Sidebar Shortcuts & Side Panel (Zero Protrusion!) ===== */\n.dfmp-dg-el-group {\n  margin-top: 6px;\n  padding-top: 6px;\n  border-top: 1px solid #e4e7ed;\n  display: flex;\n  flex-direction: column;\n}\n.dfmp-dg-el-btn {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  width: 100%;\n  border: 0;\n  background: transparent;\n  line-height: 26px;\n  font-size: 13px;\n  color: #606266;\n  padding: 0 8px 0 12px;\n  text-align: left;\n  outline: none;\n  cursor: pointer;\n  font-family: inherit;\n  white-space: nowrap;\n  transition: color 0.14s, background 0.14s;\n}\n.dfmp-dg-el-btn:hover {\n  color: #409eff;\n  background: rgba(64, 158, 255, 0.06);\n}\n.dfmp-dg-el-btn.is-clear {\n  margin-top: 5px;\n  padding-top: 5px;\n  border-top: 1px solid #ebeef5;\n  color: #909399;\n}\n.dfmp-dg-el-btn.is-clear:hover {\n  color: #f56c6c;\n  background: rgba(245, 108, 108, 0.06);\n}\n\n/* Flush left-docked panel fallback (ONLY shown while a non-sidebar calendar popup is open) */\n.dfmp-dg-left-rail {\n  position: fixed;\n  z-index: 99996;\n  pointer-events: auto;\n  display: none;\n  flex-direction: column;\n  width: 108px;\n  padding: 6px 0;\n  border-radius: 4px 0 0 4px;\n  background: #ffffff;\n  border: 1px solid #e4e7ed;\n  border-right: none;\n  box-shadow: -2px 2px 10px rgba(0, 0, 0, 0.08);\n  user-select: none;\n}\n.dfmp-dg-left-rail.open { display: flex; }\n.dfmp-dg-left-rail .dfmp-dg-el-group {\n  margin-top: 0;\n  padding-top: 0;\n  border-top: none;\n}\n\n.dfmp-dg-btn {\n  height: 22px;\n  padding: 0 7px;\n  border-radius: 5px;\n  border: 1px solid var(--dfmp-border-strong);\n  background: var(--dfmp-btn-bg);\n  color: var(--dfmp-ink);\n  font-size: 11px;\n  font-weight: 600;\n  font-family: inherit;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  transition: background 0.14s, border-color 0.14s, color 0.14s;\n}\n.dfmp-dg-btn:hover {\n  border-color: var(--dfmp-accent);\n  color: var(--dfmp-accent);\n  background: var(--dfmp-accent-soft);\n}\n.dfmp-dg-btn.is-primary {\n  background: var(--dfmp-accent-soft);\n  border-color: var(--dfmp-accent);\n  color: var(--dfmp-accent);\n}\n.dfmp-dg-btn.is-danger:hover {\n  border-color: #f87171;\n  color: #dc2626;\n  background: rgba(239, 68, 68, 0.12);\n}\n\n.dfmp-dg-panel {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.dfmp-dg-card {\n  border-radius: 9px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface-subtle);\n  padding: 9px 10px;\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n.dfmp-dg-card-title {\n  font-size: 11.5px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n}\n.dfmp-dg-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  font-size: 11.5px;\n  color: var(--dfmp-ink);\n}\n.dfmp-dg-sub {\n  font-size: 10.5px;\n  color: var(--dfmp-ink-2);\n  line-height: 1.45;\n}\n.dfmp-dg-select {\n  height: 24px;\n  padding: 0 7px;\n  border-radius: 6px;\n  border: 1px solid var(--dfmp-border-strong);\n  background: var(--dfmp-surface);\n  color: var(--dfmp-ink);\n  font-size: 11px;\n  font-family: inherit;\n  cursor: pointer;\n}\n.dfmp-dg-field-item {\n  border-radius: 7px;\n  border: 1px solid var(--dfmp-border-light);\n  background: var(--dfmp-surface);\n  padding: 7px 8px;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.dfmp-dg-field-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n}\n.dfmp-dg-field-name {\n  font-size: 11.5px;\n  font-weight: 700;\n  color: var(--dfmp-ink);\n}\n.dfmp-dg-field-range {\n  font-family: var(--dfmp-mono);\n  font-size: 10.5px;\n  color: var(--dfmp-ink-2);\n}\n.dfmp-dg-field-ops {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px;\n}\n";

  // Passive offline fallback catalog & code bank (only used if user clicks "+ 安装" while offline; NEVER force-installed!)
  pageWin.__DFM_OFFLINE_REGISTRY__ = {"registryVersion": "2.0.0", "updatedAt": "2026-12-31", "name": "SMT DFM ERP 奖杯展示墙插件市场", "wikiUrl": "https://github.com/qpyfy/DFM/wiki", "repoUrl": "https://github.com/qpyfy/DFM", "sdkVersion": "1.0.0", "plugins": [{"id": "measure", "name": "2D 智能测量标尺", "shortName": "测量", "version": "1.2.0", "category": "测量工具", "tags": ["2D", "智能测圆", "同心圆环", "焊盘边缘吸附", "吸附范围可调", "mm/mil"], "shortcut": "R", "author": "SMT DFM Team", "updatedAt": "2026-12-31", "minCoreVersion": "2.2.5", "defaultInstalled": true, "description": "在 ERP 2D/Gerber 视图叠加高精度智能测量：支持多色多次测距、智能测圆（圆内吸圆+滚轮扩环 / 圆边自动 3 点测圆 / 非圆自动切测距）、同心圆自动算圆环宽、焊盘全边缘连续吸附与下拉可调吸附范围/圆心范围，标注智能避让且右键逐级撤回。", "highlights": ["智能测圆合二为一：点圆内自动吸圆并支持滚轮外扩圆环，点圆边自动进入 3 点测圆，点非圆板面自动切换测距起点", "测量两个及以上同心圆时自动计算并绘制圆环单边宽 / 最小环宽 / 偏心距，且全部标注智能避让不重叠", "统一「吸附」下拉菜单：自由开关正交/圆边/焊盘吸附（支持铜盘全边缘连续吸附，无遮挡高亮框），并可实时调节吸附范围（默认 8px）与圆心范围（默认 14px）"], "usage": ["点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D），按 D 在测距与测圆间快速切换", "测圆模式下：点圆内吸圆（滚轮外扩同心环）、点圆边 3 点定圆、点非圆板面自动切测距；测两同心圆自动算圆环", "点击「吸附」下拉菜单可独立开关吸附项并调节吸附范围 / 圆心范围，右键可逐级撤回取点与标注"], "changelog": "v1.2.0：新增智能测圆（吸圆+3点合一、非圆自动切测距）、同心圆自动圆环宽、铜盘优先全边缘连续吸附（无高亮框）、下拉可调吸附范围（8px）/圆心范围（14px）、标签智能避让与右键逐级撤回，精简移除画布标尺与复制按钮。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z\"></path><path d=\"m14.5 12.5 2-2\"></path><path d=\"m11.5 9.5 2-2\"></path><path d=\"m8.5 6.5 2-2\"></path><path d=\"m17.5 15.5 2-2\"></path></svg>", "pedestal": {"preset": "gallery-white", "depth": 52, "thickness": 38, "plaqueText": "CAD RULER", "pattern": "grid"}, "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/measure/index.js", "mirrorUrls": ["https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/measure/index.js", "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/measure/index.js"], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-measure"}, {"id": "hide-tht", "name": "仅隐藏插件", "shortName": "藏插件", "version": "1.0.0", "category": "视图过滤", "tags": ["仅隐藏插件", "THT", "SMT专注", "快捷键 H"], "shortcut": "H", "author": "SMT DFM Team", "updatedAt": "2026-12-24", "minCoreVersion": "2.0.0", "defaultInstalled": false, "description": "一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。", "highlights": ["精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示", "支持快捷键 H 一键切换，悬浮条角标实时展示当前隐藏插件数量", "停用或卸载插件时自动恢复全部被隐藏的插件器件"], "usage": ["点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件", "再次点击或按 H，立即恢复全部插件显示"], "changelog": "v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 3D/2D 视图一键仅隐藏 THT 插件。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"4\" width=\"12\" height=\"9\" rx=\"2\"></rect><line x1=\"9\" y1=\"13\" x2=\"9\" y2=\"20\"></line><line x1=\"15\" y1=\"13\" x2=\"15\" y2=\"20\"></line><line x1=\"3\" y1=\"3\" x2=\"21\" y2=\"21\"></line></svg>", "pedestal": {"preset": "gallery-white", "depth": 48, "thickness": 38, "plaqueText": "THT FILTER", "pattern": "stripes"}, "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/hide-tht/index.js", "mirrorUrls": ["https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/hide-tht/index.js", "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/hide-tht/index.js"], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht"}, {"id": "bom-lcsc", "name": "BOM C编号快查", "shortName": "C编号", "version": "1.0.0", "category": "BOM 效率", "tags": ["BOM", "C编号", "单击复制", "双击跳立创商城"], "shortcut": "", "author": "SMT DFM Team", "updatedAt": "2026-12-24", "minCoreVersion": "2.0.0", "defaultInstalled": false, "description": "自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。", "highlights": ["BOM 表格内任意 C 编号单击即复制，带绿色高亮反馈与顶部提示，不误跳网页", "双击 C 编号直达立创商城对应器件页（so.szlcsc.com）", "零 DOM 侵入，100% 兼容 ERP 虚拟滚动表格，不破坏原表渲染"], "usage": ["安装后自动生效，点击右侧悬浮条图标可随时开启或暂停增强", "在 BOM 表中单击任意 C 编号复制，双击即可打开立创商城器件页面"], "changelog": "v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 虚拟滚动 BOM 表单击复制与双击跳立创商城。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\"></rect><path d=\"M10.5 9.5a2.5 2.5 0 1 0 0 5\"></path><path d=\"M15 9l6-6\"></path><polyline points=\"16 3 21 3 21 8\"></polyline></svg>", "pedestal": {"preset": "gallery-white", "depth": 46, "thickness": 38, "plaqueText": "LCSC BOM", "pattern": "circuit"}, "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/bom-lcsc/index.js", "mirrorUrls": ["https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/bom-lcsc/index.js", "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/bom-lcsc/index.js"], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc"}, {"id": "erp-date-guard", "name": "更好的ERP", "shortName": "更好的ERP", "version": "2.2.0", "category": "ERP 效率", "tags": ["更好的ERP", "订单详情分层", "PCB钢网直达", "日期防呆", "左侧快捷栏"], "shortcut": "", "author": "SMT DFM Team", "updatedAt": "2027-01-01", "minCoreVersion": "2.2.6", "defaultInstalled": false, "description": "全方位优化嘉立创 ERP 操作体验：① 订单详情页按原 ERP 平铺表格风格无痕分层为「功能区（含 PCB/钢网超链接）+ 订单详情区 + 次要数据区（默认折叠）」；② 搜索页日期防呆自动对齐 3 个月并原生融入日历左侧翻窗与一键清除起止时间。", "highlights": ["1:1 原生 ERP 表格风格三层重构：顶部「功能区」聚合全部查看/下载操作与 PCB/钢网快捷跳转；中部「订单详情区」保持原表灰底白格风格呈现核心工艺参数；底部「次要数据区」默认折叠", "通用 DOM 识别引擎：同时兼容 <table>、Element UI <el-row>/<el-col>、el-descriptions 与 Flex/Grid 布局，零侵入代理原页 Vue 点击且零额外网络请求", "搜索日期防呆快查：改单边日期超 3 个月自动对齐，点击打开日历时在左侧原生栏提供上/下 3 个月、近 7 天/1 月/3 月及清除起止时间"], "usage": ["打开 ERP 订单详情页（含提交工厂内嵌详情）自动呈现原生风格三层表格，点右上角「显示原表」可随时切回", "在功能区直接点 PCB / 钢网等快捷超链接直达对应位置（点「配置超链接」可自定义链接模板）", "在工程列表页点击日期框修改时间时，直接在日历左侧栏使用上/下 3 个月或「清除起止时间」"], "changelog": "v2.2.0：彻底修复提交工厂页顶部搜索框与列表表头「SMT订单编号」抢占锚点导致的未命中问题；升级为详情专属锚点多候选遍历、单元格嵌套表回退、同源 iframe 穿透，并在面板增加版本号与一键本地 DOM 诊断（零网络请求）。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2.5\"></rect><line x1=\"3\" y1=\"9.5\" x2=\"21\" y2=\"9.5\"></line><line x1=\"9\" y1=\"9.5\" x2=\"9\" y2=\"20\"></line><polyline points=\"12.5 14.5 14.3 16.3 17.8 12.8\"></polyline></svg>", "pedestal": {"preset": "gallery-white", "depth": 48, "thickness": 38, "plaqueText": "BETTER ERP", "pattern": "bevel"}, "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/erp-date-guard/index.js", "mirrorUrls": ["https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/erp-date-guard/index.js", "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/erp-date-guard/index.js"], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-erp-date-guard"}]};
  pageWin.__DFM_OFFLINE_PLUGIN_BANK__ = {"measure": "/**\n * SMT DFM Platform Module: 2D Smart Measurement Ruler (v1.2.0 · SDK v1)\n * - Multi-color 2D distance measurements + Unified Smart Circle mode (Inside auto-pick + Wheel concentric ring / Edge auto 3-point / Non-circle auto-switch to distance)\n * - Automatic concentric annular ring calculation (wall thickness, min wall, eccentricity) whenever 2+ pinned circles are concentric\n * - Copper-first continuous pad-edge projection snap + adjustable pixel snap range (default 8px) & circle-center range (default 14px), zero pad highlight box\n * - Smart 12-angle x 4-tier label collision avoidance, right-click step-by-step undo, strict ERP 2D <-> 3D handoff safety\n */\n(function (global) {\n  \"use strict\";\n\n  const MM_TO_MIL = 1 / 0.0254;\n  const GERBER_UNIT_MM = 0.254; // web.json 10-mil units -> mm\n\n  // Hand-drawn inline SVG icons (zero Emoji policy!)\n  const M_ICONS = {\n    dist: `<svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z\"></path><path d=\"m14.5 12.5 2-2\"></path><path d=\"m11.5 9.5 2-2\"></path><path d=\"m8.5 6.5 2-2\"></path></svg>`,\n    circle: `<svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"></circle><line x1=\"6\" y1=\"18\" x2=\"18\" y2=\"6\"></line><circle cx=\"12\" cy=\"12\" r=\"1.5\" fill=\"currentColor\"></circle></svg>`,\n    snap: `<svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3\"></circle><line x1=\"12\" y1=\"2\" x2=\"12\" y2=\"6\"></line><line x1=\"12\" y1=\"18\" x2=\"12\" y2=\"22\"></line><line x1=\"2\" y1=\"12\" x2=\"6\" y2=\"12\"></line><line x1=\"18\" y1=\"12\" x2=\"22\" y2=\"12\"></line></svg>`,\n    chevDown: `<svg width=\"10\" height=\"10\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"6 9 12 15 18 9\"></polyline></svg>`,\n    del: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"18\" y1=\"6\" x2=\"6\" y2=\"18\"></line><line x1=\"6\" y1=\"6\" x2=\"18\" y2=\"18\"></line></svg>`\n  };\n\n  // 10 distinct high-contrast CAD colors for consecutive distance measurements\n  const MEASURE_PALETTE = [\n    { name: \"橙\", stroke: \"#f97316\", soft: \"rgba(249,115,22,0.22)\", guide: \"rgba(249,115,22,0.50)\", badgeBg: \"#ea580c\" },\n    { name: \"青\", stroke: \"#06b6d4\", soft: \"rgba(6,182,212,0.22)\",  guide: \"rgba(6,182,212,0.50)\",  badgeBg: \"#0891b2\" },\n    { name: \"紫\", stroke: \"#a855f7\", soft: \"rgba(168,85,247,0.22)\", guide: \"rgba(168,85,247,0.50)\", badgeBg: \"#9333ea\" },\n    { name: \"绿\", stroke: \"#10b981\", soft: \"rgba(16,185,129,0.22)\", guide: \"rgba(16,185,129,0.50)\", badgeBg: \"#059669\" },\n    { name: \"粉\", stroke: \"#ec4899\", soft: \"rgba(236,72,153,0.22)\", guide: \"rgba(236,72,153,0.50)\", badgeBg: \"#db2777\" },\n    { name: \"金\", stroke: \"#eab308\", soft: \"rgba(234,179,8,0.22)\",  guide: \"rgba(234,179,8,0.50)\",  badgeBg: \"#ca8a04\" },\n    { name: \"蓝\", stroke: \"#3b82f6\", soft: \"rgba(59,130,246,0.22)\", guide: \"rgba(59,130,246,0.50)\", badgeBg: \"#2563eb\" },\n    { name: \"红\", stroke: \"#ef4444\", soft: \"rgba(239,68,68,0.22)\",  guide: \"rgba(239,68,68,0.50)\",  badgeBg: \"#dc2626\" },\n    { name: \"柠\", stroke: \"#84cc16\", soft: \"rgba(132,204,22,0.22)\", guide: \"rgba(132,204,22,0.50)\", badgeBg: \"#65a30d\" },\n    { name: \"靛\", stroke: \"#6366f1\", soft: \"rgba(99,102,241,0.22)\", guide: \"rgba(99,102,241,0.50)\", badgeBg: \"#4f46e5\" }\n  ];\n\n  const CIRCLE_PALETTE = [\"#06b6d4\", \"#f97316\", \"#a855f7\", \"#10b981\", \"#ec4899\", \"#eab308\", \"#38bdf8\"];\n\n  const CIRCLE_LAYER_META = {\n    HOLE_NPTH:       { label: \"非金属孔\", side: \"ALL\", prio: 10 },\n    HOLE_PTH:        { label: \"金属孔\",   side: \"ALL\", prio: 9 },\n    HOLE:            { label: \"钻孔\",     side: \"ALL\", prio: 8 },\n    TOP:             { label: \"顶层铜盘\", side: \"T\",   prio: 7 },\n    BOTTOM:          { label: \"底层铜盘\", side: \"B\",   prio: 7 },\n    MULTI:           { label: \"多层焊盘\", side: \"ALL\", prio: 6 },\n    TOP_SOLDER_MASK: { label: \"顶层阻焊\", side: \"T\",   prio: 5 },\n    BOT_SOLDER_MASK: { label: \"底层阻焊\", side: \"B\",   prio: 5 },\n    TOP_DFM_PASTE:   { label: \"顶层钢网\", side: \"T\",   prio: 4 },\n    BOT_DFM_PASTE:   { label: \"底层钢网\", side: \"B\",   prio: 4 },\n    TOP_PASTE_MASK:  { label: \"顶层钢网\", side: \"T\",   prio: 4 },\n    BOT_PASTE_MASK:  { label: \"底层钢网\", side: \"B\",   prio: 4 },\n    OUTLINE:         { label: \"板框圆\",   side: \"ALL\", prio: 3 },\n    TOP_SILK:        { label: \"顶层丝印\", side: \"T\",   prio: 2 },\n    BOT_SILK:        { label: \"底层丝印\", side: \"B\",   prio: 2 }\n  };\n\n  // Copper-first priority so pad edges align 1:1 with visible metallic pads (not oversized solder-mask openings!)\n  const PAD_LAYER_META = {\n    HOLE_NPTH:       { side: \"ALL\", prio: 11, isHole: true },\n    HOLE_PTH:        { side: \"ALL\", prio: 11, isHole: true },\n    HOLE:            { side: \"ALL\", prio: 10, isHole: true },\n    MULTI:           { side: \"ALL\", prio: 10, isHole: false },\n    TOP:             { side: \"T\",   prio: 9,  isHole: false },\n    BOTTOM:          { side: \"B\",   prio: 9,  isHole: false },\n    TOP_DFM_PASTE:   { side: \"T\",   prio: 8,  isHole: false },\n    BOT_DFM_PASTE:   { side: \"B\",   prio: 8,  isHole: false },\n    TOP_PASTE_MASK:  { side: \"T\",   prio: 7,  isHole: false },\n    BOT_PASTE_MASK:  { side: \"B\",   prio: 7,  isHole: false },\n    TOP_SOLDER_MASK: { side: \"T\",   prio: 5,  isHole: false },\n    BOT_SOLDER_MASK: { side: \"B\",   prio: 5,  isHole: false }\n  };\n\n  // 12 staggered angles for smart collision-avoided badge placement\n  const CIRCLE_STAGGER_ANGLES = [\n    -Math.PI / 4,\n    (3 * Math.PI) / 4,\n    Math.PI / 4,\n    (-3 * Math.PI) / 4,\n    -Math.PI / 6,\n    (5 * Math.PI) / 6,\n    Math.PI / 6,\n    (-5 * Math.PI) / 6,\n    -Math.PI / 3,\n    (2 * Math.PI) / 3,\n    Math.PI / 3,\n    (-2 * Math.PI) / 3\n  ];\n\n  function esc(str) {\n    return String(str == null ? \"\" : str)\n      .replace(/&/g, \"&amp;\")\n      .replace(/</g, \"&lt;\")\n      .replace(/>/g, \"&gt;\")\n      .replace(/\"/g, \"&quot;\");\n  }\n\n  function formatDiaVal(valMm, unit) {\n    if (unit === \"mil\") return `${(valMm * MM_TO_MIL).toFixed(1)} mil`;\n    return `${valMm.toFixed(valMm < 2.0 ? 3 : 2)} mm`;\n  }\n\n  function formatCoordData(ptMm, originMm, unit) {\n    const mul = unit === \"mil\" ? MM_TO_MIL : 1;\n    const dec = unit === \"mil\" ? 1 : 2;\n    const fmt = (v) => (v * mul).toFixed(dec);\n    const fmtSigned = (v) => (v >= 0 ? \"+\" : \"\") + (v * mul).toFixed(dec);\n    const res = {\n      unit,\n      xStr: ptMm ? fmt(ptMm.x) : \"--\",\n      yStr: ptMm ? fmt(ptMm.y) : \"--\",\n      hasDelta: false,\n      dxStr: \"\",\n      dyStr: \"\",\n      distStr: \"\",\n      angStr: \"\"\n    };\n    if (ptMm && originMm) {\n      const dx = ptMm.x - originMm.x;\n      const dy = ptMm.y - originMm.y;\n      const dist = Math.hypot(dx, dy);\n      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;\n      res.hasDelta = true;\n      res.dxStr = fmtSigned(dx);\n      res.dyStr = fmtSigned(dy);\n      res.distStr = fmt(dist);\n      res.angStr = ang.toFixed(1) + \"°\";\n    }\n    return res;\n  }\n\n  function snapMeasurePointMm(originMm, rawMm, pxPerMm, opts) {\n    if (!originMm || !rawMm) return { x: rawMm ? rawMm.x : 0, y: rawMm ? rawMm.y : 0, snap: \"none\" };\n    const { autoSnap = true, shiftKey = false, altKey = false, rangePx = 8 } = opts || {};\n    if (altKey || (!autoSnap && !shiftKey)) {\n      return { x: rawMm.x, y: rawMm.y, snap: \"none\" };\n    }\n    const dx = rawMm.x - originMm.x;\n    const dy = rawMm.y - originMm.y;\n    const dist = Math.hypot(dx, dy);\n    if (dist < 1e-4) return { x: rawMm.x, y: rawMm.y, snap: \"none\" };\n\n    // Shift held: strict 0° / 45° / 90° lock\n    if (shiftKey) {\n      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;\n      const lockedDeg = Math.round(rawDeg / 45) * 45;\n      const mod = ((lockedDeg % 180) + 180) % 180;\n      if (mod === 0) return { x: rawMm.x, y: originMm.y, snap: \"H\" };\n      if (mod === 90) return { x: originMm.x, y: rawMm.y, snap: \"V\" };\n      const rad = (lockedDeg * Math.PI) / 180;\n      const proj = dx * Math.cos(rad) + dy * Math.sin(rad);\n      return {\n        x: originMm.x + proj * Math.cos(rad),\n        y: originMm.y + proj * Math.sin(rad),\n        snap: \"D45\"\n      };\n    }\n\n    const scale = Math.max(0.1, Number(pxPerMm) || 10);\n    const tolPx = Math.max(4, Math.min(24, Number(rangePx) || 8));\n    const absDx = Math.abs(dx);\n    const absDy = Math.abs(dy);\n    const degH = (Math.atan2(absDy, absDx) * 180) / Math.PI;\n    const degV = (Math.atan2(absDx, absDy) * 180) / Math.PI;\n    const perpHPx = absDy * scale;\n    const perpVPx = absDx * scale;\n\n    if (absDx >= absDy && (degH <= 5.0 || perpHPx <= tolPx)) {\n      return { x: rawMm.x, y: originMm.y, snap: \"H\" };\n    }\n    if (absDy > absDx && (degV <= 5.0 || perpVPx <= tolPx)) {\n      return { x: originMm.x, y: rawMm.y, snap: \"V\" };\n    }\n    return { x: rawMm.x, y: rawMm.y, snap: \"none\" };\n  }\n\n  function pcbMmToScreenPx(xMm, yMm, bbox, rect, xInv) {\n    const spanX = bbox.maxX - bbox.minX;\n    const spanY = bbox.maxY - bbox.minY;\n    const xMil = xMm * MM_TO_MIL;\n    const yMil = yMm * MM_TO_MIL;\n    const nx = xInv ? (bbox.maxX - xMil) / spanX : (xMil - bbox.minX) / spanX;\n    const ny = (bbox.maxY - yMil) / spanY;\n    return { x: nx * rect.width, y: ny * rect.height };\n  }\n\n  function computeCircumcircleMm(p1, p2, p3) {\n    if (!p1 || !p2 || !p3) return null;\n    const ax = p2.x - p1.x, ay = p2.y - p1.y;\n    const bx = p3.x - p1.x, by = p3.y - p1.y;\n    const d = 2 * (ax * by - ay * bx);\n    if (Math.abs(d) < 1e-7) return null;\n    const a2 = ax * ax + ay * ay;\n    const b2 = bx * bx + by * by;\n    const ux = (by * a2 - ay * b2) / d;\n    const uy = (ax * b2 - bx * a2) / d;\n    const r = Math.hypot(ux, uy);\n    if (!Number.isFinite(r) || r < 0.01 || r > 500) return null;\n    return { cx: p1.x + ux, cy: p1.y + uy, r };\n  }\n\n  function computeAnnularRingMetrics(cA, cB) {\n    if (!cA || !cB) return null;\n    const inner = cA.r <= cB.r ? cA : cB;\n    const outer = cA.r <= cB.r ? cB : cA;\n    const radialAvg = outer.r - inner.r;\n    if (radialAvg <= 0.002) return null;\n    const ecc = Math.hypot(outer.cx - inner.cx, outer.cy - inner.cy);\n    const minWall = Math.max(0, radialAvg - ecc);\n    const maxWall = radialAvg + ecc;\n    return {\n      inner, outer,\n      innerDia: inner.r * 2,\n      outerDia: outer.r * 2,\n      wallAvg: radialAvg,\n      wallMin: minWall,\n      wallMax: maxWall,\n      ecc\n    };\n  }\n\n  function computeAutoConcentricRings(circles) {\n    if (!Array.isArray(circles) || circles.length < 2) return [];\n    const sorted = circles.map((c, idx) => ({ ...c, _origIdx: idx })).sort((a, b) => a.r - b.r);\n    const rings = [];\n    const usedPairs = new Set();\n    for (let i = 0; i < sorted.length; i++) {\n      const inner = sorted[i];\n      let bestOuter = null;\n      for (let j = i + 1; j < sorted.length; j++) {\n        const outer = sorted[j];\n        const dr = outer.r - inner.r;\n        if (dr < 0.012) continue;\n        const ecc = Math.hypot(outer.cx - inner.cx, outer.cy - inner.cy);\n        if (ecc + inner.r <= outer.r + Math.max(0.08, inner.r * 0.12)) {\n          bestOuter = outer;\n          break;\n        }\n      }\n      if (bestOuter) {\n        const pk = `${inner._origIdx}::${bestOuter._origIdx}`;\n        if (!usedPairs.has(pk)) {\n          usedPairs.add(pk);\n          const metrics = computeAnnularRingMetrics(inner, bestOuter);\n          if (metrics) rings.push({ inner, outer: bestOuter, metrics, color: \"#10b981\" });\n        }\n      }\n    }\n    return rings;\n  }\n\n  function boxesOverlap(a, b) {\n    return !(a.x1 <= b.x0 || a.x0 >= b.x1 || a.y1 <= b.y0 || a.y0 >= b.y1);\n  }\n\n  function placeAvoidedBadgeBox(cPx, rPx, boxW, boxH, W, H, placedBoxes, prefOrderIdx) {\n    const pad = 4;\n    const radialSteps = [12, 34, 58, 84];\n    const angCount = CIRCLE_STAGGER_ANGLES.length;\n    const pIdx = Number(prefOrderIdx) || 0;\n\n    for (let ri = 0; ri < radialSteps.length; ri++) {\n      const extra = radialSteps[ri];\n      for (let ai = 0; ai < angCount; ai++) {\n        const ang = CIRCLE_STAGGER_ANGLES[(ai + pIdx) % angCount];\n        const cosA = Math.cos(ang), sinA = Math.sin(ang);\n        const ax = cPx.x + rPx * cosA;\n        const ay = cPx.y + rPx * sinA;\n        const tipX = cPx.x + (rPx + extra) * cosA;\n        const tipY = cPx.y + (rPx + extra) * sinA;\n        const lx = cosA >= 0 ? tipX : tipX - boxW;\n        const ly = sinA <= 0 ? tipY : tipY + boxH;\n        if (lx < 8 || lx + boxW > W - 8 || ly - boxH < 8 || ly > H - 8) continue;\n        const cand = { x0: lx - pad, y0: ly - boxH - pad, x1: lx + boxW + pad, y1: ly + pad };\n        let hit = false;\n        for (let bi = 0; bi < placedBoxes.length; bi++) {\n          if (boxesOverlap(cand, placedBoxes[bi])) { hit = true; break; }\n        }\n        if (!hit) {\n          placedBoxes.push(cand);\n          return { lx, ly, anchorX: ax, anchorY: ay, attachX: cosA >= 0 ? lx : lx + boxW, attachY: ly - boxH / 2, ang };\n        }\n      }\n    }\n\n    const baseAng = CIRCLE_STAGGER_ANGLES[pIdx % angCount];\n    const cosA = Math.cos(baseAng), sinA = Math.sin(baseAng);\n    let lx = Math.max(8, Math.min(W - boxW - 8, cPx.x + Math.min(rPx * 0.72 + 12, 140)));\n    let ly = Math.max(boxH + 8, Math.min(H - 8, cPx.y - Math.min(rPx * 0.72 + 12, 120)));\n    for (let step = 0; step < 12; step++) {\n      const tryLy = ly + (step % 2 === 0 ? 1 : -1) * Math.ceil(step / 2) * (boxH + 8);\n      if (tryLy - boxH < 8 || tryLy > H - 8) continue;\n      const cand = { x0: lx - pad, y0: tryLy - boxH - pad, x1: lx + boxW + pad, y1: tryLy + pad };\n      let hit = false;\n      for (let bi = 0; bi < placedBoxes.length; bi++) {\n        if (boxesOverlap(cand, placedBoxes[bi])) { hit = true; break; }\n      }\n      if (!hit) { ly = tryLy; break; }\n    }\n    placedBoxes.push({ x0: lx - pad, y0: ly - boxH - pad, x1: lx + boxW + pad, y1: ly + pad });\n    return {\n      lx, ly,\n      anchorX: cPx.x + rPx * cosA,\n      anchorY: cPx.y + rPx * sinA,\n      attachX: lx >= cPx.x ? lx : lx + boxW,\n      attachY: ly - boxH / 2,\n      ang: baseAng\n    };\n  }\n\n  /* ===== Gerber Circle & Pad Spatial Indexes (from bridge.captured.webText) ===== */\n  function buildCircleIndex(webText) {\n    if (!webText || typeof webText !== \"string\") return null;\n    const S = GERBER_UNIT_MM;\n    const layerNames = {};\n    const rawCircles = [];\n    const lines = webText.split(\"\\n\");\n    for (let li = 0; li < lines.length; li++) {\n      const line = lines[li].trim();\n      if (!line || line[0] !== \"[\") continue;\n      const isLayer = line.startsWith('[\"LAYER\"');\n      const isFillCircle = line.startsWith('[\"FILL\"') && line.includes('\"CIRCLE\"');\n      const isPolyArc = line.startsWith('[\"POLY\"') && line.includes('\"ARC\"');\n      if (!isLayer && !isFillCircle && !isPolyArc) continue;\n      let arr;\n      try { arr = JSON.parse(line); } catch { continue; }\n      if (!Array.isArray(arr) || !arr.length) continue;\n\n      if (isLayer && arr.length >= 3) {\n        layerNames[arr[1]] = String(arr[2] || \"\").trim().toUpperCase();\n      } else if (isFillCircle && arr.length >= 8 && Array.isArray(arr[7])) {\n        const lname = layerNames[arr[4]] || \"\";\n        const meta = CIRCLE_LAYER_META[lname];\n        if (!meta) continue;\n        const shapes = arr[7];\n        for (let si = 0; si < shapes.length; si++) {\n          const sh = shapes[si];\n          if (!Array.isArray(sh) || sh[0] !== \"CIRCLE\" || sh.length < 4) continue;\n          const cx = Number(sh[1]) * S;\n          const cy = Number(sh[2]) * S;\n          const r = Math.abs(Number(sh[3])) * S;\n          if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(r) || r < 0.03 || r > 200) continue;\n          rawCircles.push({ cx, cy, r, layer: lname, label: meta.label, side: meta.side, prio: meta.prio, isArc: false });\n        }\n      } else if (isPolyArc && arr.length >= 7 && Array.isArray(arr[6])) {\n        const lname = layerNames[arr[4]] || \"\";\n        const meta = CIRCLE_LAYER_META[lname];\n        if (!meta) continue;\n        const pts = arr[6];\n        for (let pi = 2; pi < pts.length - 3; pi++) {\n          if (pts[pi] !== \"ARC\") continue;\n          const x1 = Number(pts[pi - 2]) * S, y1 = Number(pts[pi - 1]) * S;\n          const angDeg = Number(pts[pi + 1]);\n          const x2 = Number(pts[pi + 2]) * S, y2 = Number(pts[pi + 3]) * S;\n          if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2) || !Number.isFinite(angDeg)) continue;\n          const absAng = Math.abs(angDeg);\n          if (absAng < 10 || absAng > 359.5) continue;\n          const dx = x2 - x1, dy = y2 - y1;\n          const chord = Math.hypot(dx, dy);\n          if (chord < 0.03) continue;\n          const halfRad = (absAng * Math.PI) / 360;\n          const sinH = Math.sin(halfRad);\n          if (sinH < 1e-4) continue;\n          const r = chord / (2 * sinH);\n          if (!Number.isFinite(r) || r < 0.04 || r > 200) continue;\n          const h = Math.sqrt(Math.max(0, r * r - (chord * chord) / 4));\n          const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;\n          const nx = -dy / chord, ny = dx / chord;\n          const sign = (angDeg > 0 ? 1 : -1) * (absAng <= 180 ? 1 : -1);\n          const cx = mx + sign * h * nx;\n          const cy = my + sign * h * ny;\n          const startAng = Math.atan2(y1 - cy, x1 - cx);\n          const sweepRad = (angDeg * Math.PI) / 180;\n          rawCircles.push({\n            cx, cy, r,\n            layer: lname,\n            label: meta.label + \"(弧)\",\n            side: meta.side,\n            prio: meta.prio - 0.5,\n            isArc: true,\n            startAng,\n            sweepRad\n          });\n        }\n      }\n    }\n\n    const dedup = new Map();\n    for (let i = 0; i < rawCircles.length; i++) {\n      const c = rawCircles[i];\n      const key = `${Math.round(c.cx * 40)},${Math.round(c.cy * 40)},${Math.round(c.r * 40)},${c.side}`;\n      const prev = dedup.get(key);\n      if (!prev || c.prio > prev.prio) dedup.set(key, c);\n    }\n\n    const cell = 3.0;\n    const grid = new Map();\n    const large = [];\n    const all = Array.from(dedup.values());\n    for (let i = 0; i < all.length; i++) {\n      const c = all[i];\n      if (c.r > 8.0) {\n        large.push(c);\n      } else {\n        const gx0 = Math.floor((c.cx - c.r) / cell);\n        const gx1 = Math.floor((c.cx + c.r) / cell);\n        const gy0 = Math.floor((c.cy - c.r) / cell);\n        const gy1 = Math.floor((c.cy + c.r) / cell);\n        for (let gx = gx0; gx <= gx1; gx++) {\n          for (let gy = gy0; gy <= gy1; gy++) {\n            const gk = `${gx},${gy}`;\n            let bucket = grid.get(gk);\n            if (!bucket) { bucket = []; grid.set(gk, bucket); }\n            bucket.push(c);\n          }\n        }\n      }\n    }\n    return { cell, grid, large, count: all.length };\n  }\n\n  function queryNearbyCircles(idx, x, y, searchPadMm, side) {\n    if (!idx) return [];\n    const out = [];\n    const seen = new Set();\n    const pad = Math.min(8.0, Math.max(0.5, searchPadMm));\n    const gx0 = Math.floor((x - pad) / idx.cell);\n    const gx1 = Math.floor((x + pad) / idx.cell);\n    const gy0 = Math.floor((y - pad) / idx.cell);\n    const gy1 = Math.floor((y + pad) / idx.cell);\n    for (let gx = gx0; gx <= gx1; gx++) {\n      for (let gy = gy0; gy <= gy1; gy++) {\n        const bucket = idx.grid.get(`${gx},${gy}`);\n        if (!bucket) continue;\n        for (let i = 0; i < bucket.length; i++) {\n          const c = bucket[i];\n          if (seen.has(c)) continue;\n          if (c.side !== \"ALL\" && c.side !== side) continue;\n          seen.add(c);\n          out.push(c);\n        }\n      }\n    }\n    for (let i = 0; i < idx.large.length; i++) {\n      const c = idx.large[i];\n      if (c.side !== \"ALL\" && c.side !== side) continue;\n      out.push(c);\n    }\n    return out;\n  }\n\n  function findCircleRingsAtMm(idx, x, y, side, pxPerMm) {\n    if (!idx || !idx.count) return [];\n    const scale = Math.max(0.2, Number(pxPerMm) || 10);\n    const insideTolMm = Math.min(0.32, 9 / scale);\n    const edgeTolMm = Math.min(1.5, 14 / scale);\n    const cands = queryNearbyCircles(idx, x, y, Math.max(2.0, edgeTolMm + 1.0), side);\n    if (!cands.length) return [];\n\n    let base = null;\n    let bestScore = Infinity;\n    for (let i = 0; i < cands.length; i++) {\n      const c = cands[i];\n      if (c.isArc && c.layer !== \"OUTLINE\") continue;\n      const d = Math.hypot(x - c.cx, y - c.cy);\n      if (d <= c.r + insideTolMm) {\n        const sc = c.r * 10 + d;\n        if (sc < bestScore) { bestScore = sc; base = c; }\n      }\n    }\n    if (!base) {\n      let bestEdgeD = edgeTolMm;\n      for (let i = 0; i < cands.length; i++) {\n        const c = cands[i];\n        const edgeD = Math.abs(Math.hypot(x - c.cx, y - c.cy) - c.r);\n        if (edgeD < bestEdgeD) { bestEdgeD = edgeD; base = c; }\n      }\n    }\n    if (!base) return [];\n\n    const rawStack = [];\n    const concTol = Math.max(0.18, base.r * 0.18);\n    for (let i = 0; i < cands.length; i++) {\n      const c = cands[i];\n      if (c.isArc && c.layer !== \"OUTLINE\" && c !== base) continue;\n      const cd = Math.hypot(c.cx - base.cx, c.cy - base.cy);\n      const isConcentric = cd <= concTol;\n      const isEnclosing = (!c.isArc || c.layer === \"OUTLINE\") && c.r > base.r + 0.015 && (cd + base.r <= c.r + 0.35);\n      if (isConcentric || isEnclosing) {\n        rawStack.push({ ...c, _cd: cd });\n      }\n    }\n    rawStack.sort((a, b) => (a.r - b.r) || (a._cd - b._cd) || (b.prio - a.prio));\n\n    const stack = [];\n    for (let i = 0; i < rawStack.length; i++) {\n      const c = rawStack[i];\n      const prev = stack.length ? stack[stack.length - 1] : null;\n      if (prev && Math.abs(c.r - prev.r) < 0.012 && Math.hypot(c.cx - prev.cx, c.cy - prev.cy) < 0.08) {\n        if (c.prio > prev.prio) stack[stack.length - 1] = c;\n        continue;\n      }\n      stack.push(c);\n    }\n    return stack;\n  }\n\n  function snapToCircleEdgeMm(idx, x, y, side, pxPerMm, opts) {\n    const { autoSnap = true, altKey = false, rangePx = 8 } = opts || {};\n    if (altKey || !autoSnap || !idx || !idx.count) return { x, y, snapped: false, circle: null };\n    const scale = Math.max(0.2, Number(pxPerMm) || 10);\n    const snapTolMm = Math.min(1.5, Math.max(3, Number(rangePx) || 8) / scale);\n    const cands = queryNearbyCircles(idx, x, y, snapTolMm + 1.5, side);\n\n    let best = null;\n    let bestDist = snapTolMm;\n    for (let i = 0; i < cands.length; i++) {\n      const c = cands[i];\n      const d = Math.hypot(x - c.cx, y - c.cy);\n      if (d < 1e-5) continue;\n      const edgeD = Math.abs(d - c.r);\n      if (edgeD >= bestDist) continue;\n      if (c.isArc && c.layer !== \"OUTLINE\" && Number.isFinite(c.startAng) && Number.isFinite(c.sweepRad)) {\n        const ang = Math.atan2(y - c.cy, x - c.cx);\n        let delta = ang - c.startAng;\n        const TWO_PI = Math.PI * 2;\n        if (c.sweepRad > 0) {\n          delta = ((delta % TWO_PI) + TWO_PI) % TWO_PI;\n          if (delta > c.sweepRad + 0.12 && delta < TWO_PI - 0.12) continue;\n        } else {\n          delta = ((delta % TWO_PI) - TWO_PI) % TWO_PI;\n          if (delta < c.sweepRad - 0.12 && delta > -TWO_PI + 0.12) continue;\n        }\n      }\n      bestDist = edgeD;\n      best = {\n        x: c.cx + (c.r * (x - c.cx)) / d,\n        y: c.cy + (c.r * (y - c.cy)) / d,\n        snapped: true,\n        circle: c\n      };\n    }\n    return best || { x, y, snapped: false, circle: null };\n  }\n\n  function buildPadIndex(webText) {\n    if (!webText || typeof webText !== \"string\") return null;\n    const S = GERBER_UNIT_MM;\n    const layerNames = {};\n    const rawPads = [];\n    const lines = webText.split(\"\\n\");\n    for (let li = 0; li < lines.length; li++) {\n      const line = lines[li].trim();\n      if (!line || line[0] !== \"[\") continue;\n      const isLayer = line.startsWith('[\"LAYER\"');\n      const isFill = line.startsWith('[\"FILL\"');\n      if (!isLayer && !isFill) continue;\n      let arr;\n      try { arr = JSON.parse(line); } catch { continue; }\n      if (!Array.isArray(arr) || !arr.length) continue;\n\n      if (isLayer && arr.length >= 3) {\n        layerNames[arr[1]] = String(arr[2] || \"\").trim().toUpperCase();\n      } else if (isFill && arr.length >= 8 && Array.isArray(arr[7])) {\n        const lname = layerNames[arr[4]] || \"\";\n        const meta = PAD_LAYER_META[lname];\n        if (!meta) continue;\n        const shapes = arr[7];\n        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;\n        let isCircle = false, cr = 0, poly = null;\n        for (let si = 0; si < shapes.length; si++) {\n          const sh = shapes[si];\n          if (!Array.isArray(sh) || !sh.length) continue;\n          if (sh[0] === \"CIRCLE\" && sh.length >= 4) {\n            const cx = Number(sh[1]) * S, cy = Number(sh[2]) * S, r = Math.abs(Number(sh[3])) * S;\n            if (Number.isFinite(cx) && Number.isFinite(cy) && Number.isFinite(r) && r > 0.02) {\n              if (cx - r < x0) x0 = cx - r; if (cx + r > x1) x1 = cx + r;\n              if (cy - r < y0) y0 = cy - r; if (cy + r > y1) y1 = cy + r;\n              if (shapes.length === 1) { isCircle = true; cr = r; }\n            }\n          } else {\n            const pts = [];\n            let hasArc = false;\n            for (let pi = 0; pi < sh.length; pi++) {\n              if (sh[pi] === \"ARC\") { hasArc = true; pi++; continue; }\n              if (typeof sh[pi] === \"number\" && typeof sh[pi + 1] === \"number\") {\n                const px = sh[pi] * S, py = sh[pi + 1] * S;\n                if (px < x0) x0 = px; if (px > x1) x1 = px;\n                if (py < y0) y0 = py; if (py > y1) y1 = py;\n                pts.push([px, py]);\n                pi++;\n              }\n            }\n            if (si === 0 && !hasArc && pts.length >= 3 && pts.length <= 48) {\n              const first = pts[0], last = pts[pts.length - 1];\n              if (pts.length > 3 && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-4) pts.pop();\n              if (pts.length >= 3) poly = pts;\n            }\n          }\n        }\n        if (!Number.isFinite(x0) || !Number.isFinite(x1)) continue;\n        const w = x1 - x0, h = y1 - y0;\n        if (w < 0.06 || h < 0.06 || w > 10.0 || h > 10.0 || (w * h) > 45.0) continue;\n        if ((lname === \"TOP\" || lname === \"BOTTOM\") && Math.max(w, h) > 3.0 && Math.max(w / h, h / w) > 8.5) continue;\n        rawPads.push({\n          x0, y0, x1, y1,\n          cx: (x0 + x1) * 0.5, cy: (y0 + y1) * 0.5,\n          w, h, isCircle, r: cr, poly,\n          isHole: !!meta.isHole,\n          side: meta.side, prio: meta.prio\n        });\n      }\n    }\n\n    const dedup = new Map();\n    for (let i = 0; i < rawPads.length; i++) {\n      const p = rawPads[i];\n      const k = `${Math.round(p.cx * 20)},${Math.round(p.cy * 20)},${p.side},${p.isHole ? \"H\" : \"P\"}`;\n      const prev = dedup.get(k);\n      if (!prev || p.prio > prev.prio) dedup.set(k, p);\n    }\n\n    const cell = 2.0;\n    const grid = new Map();\n    let count = 0;\n    for (const p of dedup.values()) {\n      count++;\n      const gx0 = Math.floor(p.x0 / cell), gx1 = Math.floor(p.x1 / cell);\n      const gy0 = Math.floor(p.y0 / cell), gy1 = Math.floor(p.y1 / cell);\n      for (let gx = gx0; gx <= gx1; gx++) {\n        for (let gy = gy0; gy <= gy1; gy++) {\n          const gk = `${gx},${gy}`;\n          let b = grid.get(gk);\n          if (!b) { b = []; grid.set(gk, b); }\n          b.push(p);\n        }\n      }\n    }\n    return { cell, grid, count };\n  }\n\n  function snapToPadMm(idx, x, y, side, pxPerMm, opts) {\n    const o = opts || {};\n    const enabled = o.enabled !== undefined ? o.enabled : true;\n    if (!enabled || o.altKey || !idx || !idx.count) return null;\n    const scale = Math.max(0.2, Number(pxPerMm) || 10);\n    const rPxCfg = Math.max(3, Math.min(24, Number(o.rangePx) || 8));\n    const cPxCfg = Math.max(4, Math.min(36, Number(o.centerPx) || 14));\n    const edgeTolMm = Math.min(1.4, rPxCfg / scale);\n    const centerTolMm = Math.min(2.0, cPxCfg / scale);\n    const cornerTolMm = Math.min(0.22, Math.max(3, rPxCfg * 0.5) / scale);\n    const orthoTolMm = Math.min(0.35, rPxCfg / scale);\n    const originMm = o.originMm || null;\n    const useOrtho = !!o.snapOrtho;\n\n    const padSearch = Math.max(edgeTolMm, centerTolMm) + 1.0;\n    const gx0 = Math.floor((x - padSearch) / idx.cell), gx1 = Math.floor((x + padSearch) / idx.cell);\n    const gy0 = Math.floor((y - padSearch) / idx.cell), gy1 = Math.floor((y + padSearch) / idx.cell);\n    const seen = new Set();\n\n    let best = null;\n    let bestScore = Infinity;\n    const consider = (px, py, kind, pad, rawDist, score) => {\n      if (score < bestScore) {\n        bestScore = score;\n        best = { x: px, y: py, kind, pad, dist: rawDist };\n      }\n    };\n\n    for (let gx = gx0; gx <= gx1; gx++) {\n      for (let gy = gy0; gy <= gy1; gy++) {\n        const bucket = idx.grid.get(`${gx},${gy}`);\n        if (!bucket) continue;\n        for (let i = 0; i < bucket.length; i++) {\n          const p = bucket[i];\n          if (seen.has(p)) continue;\n          seen.add(p);\n          if (p.side !== \"ALL\" && p.side !== side) continue;\n          const cExtra = p.isCircle ? Math.max(edgeTolMm, centerTolMm) : edgeTolMm;\n          if (x < p.x0 - cExtra || x > p.x1 + cExtra || y < p.y0 - cExtra || y > p.y1 + cExtra) continue;\n\n          if (p.isCircle && p.r > 0) {\n            const dx = x - p.cx, dy = y - p.cy;\n            const d = Math.hypot(dx, dy);\n            if (d <= centerTolMm) {\n              const cScore = d * 0.45 - (p.isHole ? 0.025 : 0.015);\n              consider(p.cx, p.cy, p.isHole ? \"圆心\" : \"圆盘中心\", p, d, cScore);\n            }\n            const edgeD = Math.abs(d - p.r);\n            if (edgeD <= edgeTolMm && d > 1e-5) {\n              const ex = p.cx + (p.r * dx) / d;\n              const ey = p.cy + (p.r * dy) / d;\n              consider(ex, ey, p.isHole ? \"孔边缘\" : \"焊盘边缘\", p, edgeD, edgeD);\n            }\n            continue;\n          }\n\n          const verts = (p.poly && p.poly.length >= 3)\n            ? p.poly\n            : [[p.x0, p.y0], [p.x1, p.y0], [p.x1, p.y1], [p.x0, p.y1]];\n\n          let bestEdge = null;\n          for (let vi = 0; vi < verts.length; vi++) {\n            const a = verts[vi];\n            const b = verts[(vi + 1) % verts.length];\n            const abx = b[0] - a[0], aby = b[1] - a[1];\n            const lenSq = abx * abx + aby * aby;\n            if (lenSq < 1e-10) continue;\n            let t = ((x - a[0]) * abx + (y - a[1]) * aby) / lenSq;\n            t = Math.max(0, Math.min(1, t));\n            let ex = a[0] + t * abx;\n            let ey = a[1] + t * aby;\n\n            if (originMm && useOrtho) {\n              if (Math.abs(abx) < 1e-3 && originMm.y >= Math.min(a[1], b[1]) - 1e-4 && originMm.y <= Math.max(a[1], b[1]) + 1e-4 && Math.abs(y - originMm.y) <= orthoTolMm) {\n                ey = originMm.y;\n              } else if (Math.abs(aby) < 1e-3 && originMm.x >= Math.min(a[0], b[0]) - 1e-4 && originMm.x <= Math.max(a[0], b[0]) + 1e-4 && Math.abs(x - originMm.x) <= orthoTolMm) {\n                ex = originMm.x;\n              }\n            }\n\n            const ed = Math.hypot(x - ex, y - ey);\n            if (ed <= edgeTolMm && (!bestEdge || ed < bestEdge.d)) {\n              bestEdge = { x: ex, y: ey, d: ed, a, b };\n            }\n          }\n\n          if (bestEdge) {\n            const dA = Math.hypot(x - bestEdge.a[0], y - bestEdge.a[1]);\n            const dB = Math.hypot(x - bestEdge.b[0], y - bestEdge.b[1]);\n            const midX = (bestEdge.a[0] + bestEdge.b[0]) * 0.5;\n            const midY = (bestEdge.a[1] + bestEdge.b[1]) * 0.5;\n            const dM = Math.hypot(x - midX, y - midY);\n            const segLen = Math.hypot(bestEdge.b[0] - bestEdge.a[0], bestEdge.b[1] - bestEdge.a[1]);\n            const isTrueCorner = segLen >= 0.14;\n\n            if (isTrueCorner && dA <= cornerTolMm && dA <= dB) {\n              consider(bestEdge.a[0], bestEdge.a[1], \"焊盘角点\", p, dA, bestEdge.d - 0.005);\n            } else if (isTrueCorner && dB <= cornerTolMm) {\n              consider(bestEdge.b[0], bestEdge.b[1], \"焊盘角点\", p, dB, bestEdge.d - 0.005);\n            } else if (segLen > cornerTolMm * 2.6 && dM <= cornerTolMm * 0.7) {\n              consider(midX, midY, \"焊盘中点\", p, dM, bestEdge.d - 0.002);\n            } else {\n              consider(bestEdge.x, bestEdge.y, \"焊盘边缘\", p, bestEdge.d, bestEdge.d);\n            }\n          }\n\n          const dc = Math.hypot(x - p.cx, y - p.cy);\n          if (dc <= edgeTolMm) {\n            consider(p.cx, p.cy, \"焊盘中心\", p, dc, dc - Math.min(0.06, 2.5 / scale));\n          }\n        }\n      }\n    }\n    return best;\n  }\n\n  const measureModuleDef = {\n    apiVersion: 1,\n    id: \"measure\",\n    name: \"2D 智能测量标尺\",\n    shortName: \"测量\",\n    version: \"1.2.0\",\n    category: \"测量工具\",\n    author: \"SMT DFM Team\",\n    shortcut: \"R\",\n    defaultEnabled: true,\n    description: \"支持多色多次测距、智能测圆（圆内吸圆+滚轮扩环 / 圆边 3 点定圆 / 非圆自动切测距）、同心圆自动算圆环、铜盘全边缘连续吸附与下拉可调吸附范围/圆心范围。\",\n    highlights: [\n      \"智能测圆合二为一：点圆内自动吸圆并支持滚轮外扩圆环，点圆边自动进入 3 点测圆，点非圆板面自动切换测距起点\",\n      \"测量两个及以上同心圆时自动计算并绘制圆环单边宽 / 最小环宽 / 偏心距，且全部标注智能避让不重叠\",\n      \"统一「吸附」下拉菜单：自由开关正交/圆边/焊盘吸附（支持铜盘全边缘连续吸附，无遮挡高亮框），并可实时调节吸附范围（默认 8px）与圆心范围（默认 14px）\"\n    ],\n    usage: [\n      \"1. 点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D），按 D 切换测距/测圆\",\n      \"2. 测圆模式：点圆内吸圆（滚轮扩环）、点圆边 3 点定圆、点非圆板面自动切测距；测两同心圆自动算圆环\",\n      \"3. 点击「吸附」下拉菜单可开关吸附并调节吸附范围 / 圆心范围，右键可逐级撤回取点与标注\"\n    ],\n    tags: [\"2D\", \"智能测圆\", \"同心圆环\", \"焊盘边缘吸附\", \"吸附范围可调\", \"mm/mil\"],\n    icon: `<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z\"></path><path d=\"m14.5 12.5 2-2\"></path><path d=\"m11.5 9.5 2-2\"></path><path d=\"m8.5 6.5 2-2\"></path><path d=\"m17.5 15.5 2-2\"></path></svg>`,\n    pedestal: {\n      preset: \"gallery-white\",\n      depth: 52,\n      thickness: 38,\n      plaqueText: \"CAD RULER\",\n      pattern: \"grid\"\n    },\n\n    mount(ctx) {\n      const { bridge, bus, ui, storage } = ctx;\n\n      // Persistent preferences (synced with local UI defaults!)\n      let coordUnit = storage.get(\"unit\", \"mm\") === \"mil\" ? \"mil\" : \"mm\";\n      let snapOrtho = storage.get(\"snapOrtho\", storage.get(\"autoSnap\", true)) !== false;\n      let snapCircleEdge = storage.get(\"snapCircleEdge\", true) !== false;\n      let snapPad = storage.get(\"snapPad\", true) !== false;\n      let snapRangePx = Math.max(3, Math.min(24, Math.round(Number(storage.get(\"snapRangePx\", 8)) || 8)));\n      let snapCircleCenterPx = Math.max(4, Math.min(36, Math.round(Number(storage.get(\"snapCircleCenterPx\", 14)) || 14)));\n\n      // Tool mode & measurement collections\n      let toolMode = \"dist\";           // \"dist\" | \"circle\"\n      let pickingActive = false;       // True when click-to-measure crosshair mode is ON\n      let annotationsVisible = true;   // Saved annotations remain visible after exiting picking mode\n      let measurements = [];           // [{ id, seq, colorIdx, start: {x,y,label?}, end: {x,y,snap,padKind?}, order }]\n      let pinnedCircles = [];          // [{ id, seq, cx, cy, r, color, mode, label, pts, order }]\n      let nextSeq = 1;\n      let nextOrder = 1;\n      let draftStartMm = null;         // { x, y, label } while waiting for 2nd click in dist mode\n      let hoverHighlightId = null;\n      let listCollapsed = false;\n\n      // Smart circle & pad snap transient state\n      let circleIndexCache = { textRef: null, data: null };\n      let padIndexCache = { textRef: null, data: null };\n      let hoverCircleStack = [];\n      let hoverCircleIdx = 0;\n      let hoverCircleAnchor = null;\n      let circleHoverIntent = \"none\";  // \"inside\" | \"edge\" | \"3pt\" | \"none\"\n      let circle3Pts = [];\n      let lastCircleEdgeSnap = null;\n      let lastPadSnap = null;\n\n      let shiftDown = false;\n      let altDown = false;\n      let cachedCamBBox = null;\n      let lastXInverted = false;\n      let isIn3DView = Boolean(bridge.is2DHint === false || (typeof bridge.isErpDomIn3D === \"function\" && bridge.isErpDomIn3D()));\n      let renderRaf = 0;\n      let bboxRaf = 0;\n      let drawSeq = 0;\n      let modeSettleTimers = [];\n      let pointerDownPos = null;\n      let rightDownPos = null;\n      let boundCanvas = null;\n      let resizeObserver = null;\n\n      function getCircleIndex() {\n        const txt = bridge.captured && typeof bridge.captured.webText === \"string\" ? bridge.captured.webText : null;\n        if (!txt) return null;\n        if (circleIndexCache.textRef === txt && circleIndexCache.data) return circleIndexCache.data;\n        const data = buildCircleIndex(txt);\n        circleIndexCache = { textRef: txt, data };\n        return data;\n      }\n\n      function getPadIndex() {\n        const txt = bridge.captured && typeof bridge.captured.webText === \"string\" ? bridge.captured.webText : null;\n        if (!txt) return null;\n        if (padIndexCache.textRef === txt && padIndexCache.data) return padIndexCache.data;\n        const data = buildPadIndex(txt);\n        padIndexCache = { textRef: txt, data };\n        return data;\n      }\n\n      function isCurrently3D() {\n        return Boolean(\n          isIn3DView ||\n          bridge.is2DHint === false ||\n          (typeof bridge.isErpDomIn3D === \"function\" && bridge.isErpDomIn3D())\n        );\n      }\n\n      function clearModeSettleTimers() {\n        for (const t of modeSettleTimers) clearTimeout(t);\n        modeSettleTimers = [];\n      }\n\n      function getNextPalette() {\n        return MEASURE_PALETTE[(nextSeq - 1) % MEASURE_PALETTE.length];\n      }\n\n      function getPaletteByIdx(idx) {\n        return MEASURE_PALETTE[((idx % MEASURE_PALETTE.length) + MEASURE_PALETTE.length) % MEASURE_PALETTE.length];\n      }\n\n      function totalSavedCount() {\n        return measurements.length + pinnedCircles.length;\n      }\n\n      /* ===== DOM Creation (100% --dfmp-* themed, zero Emoji, pure SVG) ===== */\n      const svgEl = document.createElementNS(\"http://www.w3.org/2000/svg\", \"svg\");\n      svgEl.setAttribute(\"class\", \"dfmp-measure-svg\");\n      ui.root.appendChild(svgEl);\n\n      const hudEl = document.createElement(\"div\");\n      hudEl.className = \"dfmp-measure-hud\";\n      hudEl.innerHTML = `\n        <div class=\"dfmp-m-mode-seg\" role=\"group\" aria-label=\"测量模式\">\n          <button class=\"dfmp-m-mode-btn mode-on\" id=\"dfmp-m-mode-dist\" title=\"两点测距（支持正交与焊盘边缘吸附，快捷键 D 切换）\">${M_ICONS.dist}<span>测距</span></button>\n          <button class=\"dfmp-m-mode-btn\" id=\"dfmp-m-mode-circle\" title=\"智能测圆：点圆内吸圆(滚轮扩环)、点圆边 3 点定圆、点非圆自动切测距，测两同心圆自动算圆环 (D)\">${M_ICONS.circle}<span>测圆</span></button>\n        </div>\n        <span class=\"dfmp-m-swatch\" id=\"dfmp-m-next-swatch\"></span>\n        <span class=\"dfmp-m-readout\" id=\"dfmp-m-readout\">点击板面定起点</span>\n        <span class=\"dfmp-m-snap\" id=\"dfmp-m-snap\"></span>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-unit\" title=\"切换单位 (mm / mil)\">mm</button>\n        <div class=\"dfmp-m-snap-wrap\" id=\"dfmp-m-snap-wrap\">\n          <button class=\"dfmp-m-btn active\" id=\"dfmp-m-snap-btn\" title=\"展开吸附开关与吸附范围设置\">${M_ICONS.snap}<span id=\"dfmp-m-snap-lbl\">吸附 (3)</span>${M_ICONS.chevDown}</button>\n          <div class=\"dfmp-m-snap-menu\" id=\"dfmp-m-snap-menu\">\n            <label class=\"dfmp-m-snap-item\" title=\"测距时自动吸附水平 0° / 垂直 90°（Shift 锁 45°）\">\n              <span class=\"dfmp-m-snap-item-l\"><input type=\"checkbox\" id=\"dfmp-chk-ortho\" checked /><span>正交吸附</span></span>\n              <span class=\"dfmp-m-snap-item-sub\">0°/90°</span>\n            </label>\n            <label class=\"dfmp-m-snap-item\" title=\"测圆时靠近圆/圆弧边缘自动磁吸圆周并触发 3 点测圆\">\n              <span class=\"dfmp-m-snap-item-l\"><input type=\"checkbox\" id=\"dfmp-chk-circle\" checked /><span>圆边吸附</span></span>\n              <span class=\"dfmp-m-snap-item-sub\">3点定圆</span>\n            </label>\n            <label class=\"dfmp-m-snap-item\" title=\"沿焊盘任意边缘连续吸附，同时支持角点、中点与圆心吸附（无高亮框）\">\n              <span class=\"dfmp-m-snap-item-l\"><input type=\"checkbox\" id=\"dfmp-chk-pad\" checked /><span>焊盘吸附</span></span>\n              <span class=\"dfmp-m-snap-item-sub\">边缘/角/圆心</span>\n            </label>\n            <div class=\"dfmp-m-snap-divider\"></div>\n            <div class=\"dfmp-m-snap-slider-row\" title=\"调节焊盘边缘、角点、圆边及正交的屏幕吸附半径（像素）\">\n              <div class=\"dfmp-m-snap-slider-head\">\n                <span>吸附范围</span>\n                <span class=\"dfmp-m-snap-slider-val\" id=\"dfmp-snap-range-val\">8 px</span>\n              </div>\n              <input type=\"range\" id=\"dfmp-rng-snap-range\" min=\"3\" max=\"24\" step=\"1\" value=\"8\" />\n            </div>\n            <div class=\"dfmp-m-snap-slider-row\" title=\"调节圆心 / 圆盘中心的屏幕捕获半径（像素）\">\n              <div class=\"dfmp-m-snap-slider-head\">\n                <span>圆心范围</span>\n                <span class=\"dfmp-m-snap-slider-val\" id=\"dfmp-snap-center-val\">14 px</span>\n              </div>\n              <input type=\"range\" id=\"dfmp-rng-snap-center\" min=\"4\" max=\"36\" step=\"1\" value=\"14\" />\n            </div>\n          </div>\n        </div>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-undo\" title=\"撤销当前取点或撤回上一条标注 (右键 / Ctrl+Z)\">撤回</button>\n        <button class=\"dfmp-m-btn danger\" id=\"dfmp-m-clear\" title=\"清空全部测量标注\">清空</button>\n        <button class=\"dfmp-m-btn\" id=\"dfmp-m-exit\" title=\"停止取点但保留画布标注 (Esc)\">结束取点</button>\n      `;\n      ui.root.appendChild(hudEl);\n\n      const listCardEl = document.createElement(\"div\");\n      listCardEl.className = \"dfmp-measure-list-card\";\n      listCardEl.innerHTML = `\n        <div class=\"dfmp-ml-head\">\n          <span id=\"dfmp-ml-title\">已保留测量 (0)</span>\n          <div class=\"dfmp-ml-head-actions\">\n            <button class=\"dfmp-m-btn\" id=\"dfmp-ml-toggle-vis\" style=\"height:21px;padding:0 6px;font-size:11px;\" title=\"显示或隐藏画布上的测量标注\">隐藏</button>\n            <button class=\"dfmp-m-btn\" id=\"dfmp-ml-collapse\" style=\"height:21px;padding:0 6px;font-size:11px;\" title=\"折叠/展开记录列表\">收起</button>\n            <button class=\"dfmp-m-btn danger\" id=\"dfmp-ml-clear-all\" style=\"height:21px;padding:0 6px;font-size:11px;\" title=\"清空全部测量记录\">清空</button>\n          </div>\n        </div>\n        <div class=\"dfmp-ml-body\" id=\"dfmp-ml-body\"></div>\n      `;\n      ui.root.appendChild(listCardEl);\n\n      const btnModeDist = hudEl.querySelector(\"#dfmp-m-mode-dist\");\n      const btnModeCircle = hudEl.querySelector(\"#dfmp-m-mode-circle\");\n      const swatchEl = hudEl.querySelector(\"#dfmp-m-next-swatch\");\n      const readoutEl = hudEl.querySelector(\"#dfmp-m-readout\");\n      const snapBadgeEl = hudEl.querySelector(\"#dfmp-m-snap\");\n      const btnUnit = hudEl.querySelector(\"#dfmp-m-unit\");\n      const snapWrap = hudEl.querySelector(\"#dfmp-m-snap-wrap\");\n      const btnSnap = hudEl.querySelector(\"#dfmp-m-snap-btn\");\n      const snapBtnLbl = hudEl.querySelector(\"#dfmp-m-snap-lbl\");\n      const snapMenu = hudEl.querySelector(\"#dfmp-m-snap-menu\");\n      const chkOrtho = hudEl.querySelector(\"#dfmp-chk-ortho\");\n      const chkCircle = hudEl.querySelector(\"#dfmp-chk-circle\");\n      const chkPad = hudEl.querySelector(\"#dfmp-chk-pad\");\n      const rngSnapRange = hudEl.querySelector(\"#dfmp-rng-snap-range\");\n      const snapRangeVal = hudEl.querySelector(\"#dfmp-snap-range-val\");\n      const rngSnapCenter = hudEl.querySelector(\"#dfmp-rng-snap-center\");\n      const snapCenterVal = hudEl.querySelector(\"#dfmp-snap-center-val\");\n      const btnUndo = hudEl.querySelector(\"#dfmp-m-undo\");\n      const btnClear = hudEl.querySelector(\"#dfmp-m-clear\");\n      const btnExit = hudEl.querySelector(\"#dfmp-m-exit\");\n\n      const mlTitleEl = listCardEl.querySelector(\"#dfmp-ml-title\");\n      const mlBodyEl = listCardEl.querySelector(\"#dfmp-ml-body\");\n      const btnMlVis = listCardEl.querySelector(\"#dfmp-ml-toggle-vis\");\n      const btnMlCollapse = listCardEl.querySelector(\"#dfmp-ml-collapse\");\n      const btnMlClearAll = listCardEl.querySelector(\"#dfmp-ml-clear-all\");\n\n      function syncSnapDropdownUi() {\n        chkOrtho.checked = snapOrtho;\n        chkCircle.checked = snapCircleEdge;\n        chkPad.checked = snapPad;\n        rngSnapRange.value = String(snapRangePx);\n        snapRangeVal.textContent = `${snapRangePx} px`;\n        rngSnapCenter.value = String(snapCircleCenterPx);\n        snapCenterVal.textContent = `${snapCircleCenterPx} px`;\n        const cnt = (snapOrtho ? 1 : 0) + (snapCircleEdge ? 1 : 0) + (snapPad ? 1 : 0);\n        btnSnap.classList.toggle(\"active\", cnt > 0);\n        snapBtnLbl.textContent = cnt > 0 ? `吸附 (${cnt})` : \"吸附 (关)\";\n      }\n\n      function syncModeButtons() {\n        btnModeDist.classList.toggle(\"mode-on\", toolMode === \"dist\");\n        btnModeCircle.classList.toggle(\"mode-on\", toolMode === \"circle\");\n        swatchEl.style.display = toolMode === \"dist\" ? \"inline-block\" : \"none\";\n        syncSnapDropdownUi();\n      }\n\n      function setToolMode(mode, silent) {\n        if (mode !== \"dist\" && mode !== \"circle\") return;\n        toolMode = mode;\n        circle3Pts = [];\n        hoverCircleStack = [];\n        hoverCircleIdx = 0;\n        hoverCircleAnchor = null;\n        circleHoverIntent = \"none\";\n        lastCircleEdgeSnap = null;\n        if (mode !== \"dist\") {\n          draftStartMm = null;\n        }\n        syncModeButtons();\n        if (pickingActive && !isCurrently3D()) {\n          scheduleDraw(false);\n          if (!silent) {\n            ui.toast(\n              mode === \"circle\"\n                ? \"智能测圆：点圆内吸圆(滚轮扩环) · 点圆边 3 点测圆 · 点非圆自动切测距\"\n                : \"两点测距：支持焊盘边缘与正交吸附，右键可逐级撤回\"\n            );\n          }\n        }\n      }\n\n      /* ===== Canvas Alignment & Coordinate Helpers ===== */\n      function syncSvgRect() {\n        const canvas = bridge.getCanvas();\n        if (!canvas) return null;\n        const rect = canvas.getBoundingClientRect();\n        if (rect.width <= 0 || rect.height <= 0) return null;\n        svgEl.style.left = rect.left + \"px\";\n        svgEl.style.top = rect.top + \"px\";\n        svgEl.style.width = rect.width + \"px\";\n        svgEl.style.height = rect.height + \"px\";\n        svgEl.setAttribute(\"viewBox\", `0 0 ${rect.width} ${rect.height}`);\n        return rect;\n      }\n\n      function getPxPerMm(rect) {\n        if (!cachedCamBBox || !rect || rect.width <= 0) return 10;\n        const spanMm = Math.abs(cachedCamBBox.maxX - cachedCamBBox.minX) * 0.0254;\n        return spanMm > 0.01 ? rect.width / spanMm : 10;\n      }\n\n      function shouldRenderOverlay() {\n        if (isCurrently3D()) return false;\n        if (pickingActive) return true;\n        return annotationsVisible && totalSavedCount() > 0;\n      }\n\n      function updateDockBadge() {\n        ui.setButtonActive(pickingActive);\n        const cnt = totalSavedCount();\n        ui.setButtonBadge(cnt > 0 ? cnt : 0);\n      }\n\n      function collectObstacleBoxes(canvasRect) {\n        const boxes = [];\n        const addEl = (el, pad) => {\n          if (!el) return;\n          const st = getComputedStyle(el);\n          if (st.display === \"none\" || st.visibility === \"hidden\" || Number(st.opacity) === 0) return;\n          const r = el.getBoundingClientRect();\n          if (r.width <= 0 || r.height <= 0) return;\n          const p = pad || 6;\n          boxes.push({\n            x0: r.left - canvasRect.left - p,\n            y0: r.top - canvasRect.top - p,\n            x1: r.right - canvasRect.left + p,\n            y1: r.bottom - canvasRect.top + p\n          });\n        };\n        addEl(hudEl, 8);\n        addEl(listCardEl, 6);\n        return boxes;\n      }\n\n      function syncListCard() {\n        const count = totalSavedCount();\n        const autoRings = computeAutoConcentricRings(pinnedCircles);\n        listCardEl.classList.toggle(\"open\", count > 0 && !isCurrently3D());\n        mlTitleEl.textContent = `已保留测量 (${count}${autoRings.length ? ` · ${autoRings.length}环` : \"\"})`;\n        btnMlVis.textContent = annotationsVisible ? \"隐藏\" : \"显示\";\n        btnMlVis.classList.toggle(\"active\", !annotationsVisible);\n        btnMlCollapse.textContent = listCollapsed ? \"展开\" : \"收起\";\n        mlBodyEl.classList.toggle(\"collapsed\", listCollapsed);\n\n        if (count === 0) {\n          mlBodyEl.innerHTML = \"\";\n          return;\n        }\n\n        const frag = document.createDocumentFragment();\n\n        // Distance records\n        for (const m of measurements) {\n          const pal = getPaletteByIdx(m.colorIdx);\n          const d = formatCoordData(m.end, m.start, coordUnit);\n          const snapTxt = m.end.snap === \"PAD\"\n            ? (m.end.padKind || \"焊盘\")\n            : (m.end.snap === \"H\" ? \"水平\" : (m.end.snap === \"V\" ? \"垂直\" : (m.end.snap === \"D45\" ? \"45°\" : d.angStr)));\n          const row = document.createElement(\"div\");\n          row.className = \"dfmp-ml-row\";\n          row.innerHTML = `\n            <div class=\"dfmp-ml-left\">\n              <span class=\"dfmp-ml-idx\" style=\"background:${pal.badgeBg};\">#${m.seq}</span>\n              <div class=\"dfmp-ml-info\">\n                <div class=\"dfmp-ml-dist\">${esc(d.distStr)} ${esc(d.unit)} <span style=\"font-size:10px;color:var(--dfmp-ink-2);font-weight:500;\">${esc(snapTxt)}</span></div>\n                <div class=\"dfmp-ml-sub\">ΔX ${esc(d.dxStr)} · ΔY ${esc(d.dyStr)}</div>\n              </div>\n            </div>\n            <div class=\"dfmp-ml-ops\">\n              <button class=\"dfmp-ml-icon-btn del\" title=\"删除此条测量\">${M_ICONS.del}</button>\n            </div>\n          `;\n          row.addEventListener(\"mouseenter\", () => { hoverHighlightId = m.id; scheduleDraw(false); });\n          row.addEventListener(\"mouseleave\", () => { if (hoverHighlightId === m.id) { hoverHighlightId = null; scheduleDraw(false); } });\n          row.querySelector(\".del\").addEventListener(\"click\", (e) => { e.stopPropagation(); removeMeasurement(m.id); });\n          frag.appendChild(row);\n        }\n\n        // Circle records\n        for (const c of pinnedCircles) {\n          const row = document.createElement(\"div\");\n          row.className = \"dfmp-ml-row\";\n          row.innerHTML = `\n            <div class=\"dfmp-ml-left\">\n              <span class=\"dfmp-ml-idx\" style=\"background:${c.color};\">Ø</span>\n              <div class=\"dfmp-ml-info\">\n                <div class=\"dfmp-ml-dist\">Ø ${esc(formatDiaVal(c.r * 2, coordUnit))}</div>\n                <div class=\"dfmp-ml-sub\">R ${esc(formatDiaVal(c.r, coordUnit))}${c.label ? ` · ${esc(c.label)}` : \"\"}</div>\n              </div>\n            </div>\n            <div class=\"dfmp-ml-ops\">\n              <button class=\"dfmp-ml-icon-btn del\" title=\"删除此圆标注\">${M_ICONS.del}</button>\n            </div>\n          `;\n          row.addEventListener(\"mouseenter\", () => { hoverHighlightId = c.id; scheduleDraw(false); });\n          row.addEventListener(\"mouseleave\", () => { if (hoverHighlightId === c.id) { hoverHighlightId = null; scheduleDraw(false); } });\n          row.querySelector(\".del\").addEventListener(\"click\", (e) => { e.stopPropagation(); removeCircle(c.id); });\n          frag.appendChild(row);\n        }\n\n        // Auto concentric ring summaries\n        for (const ar of autoRings) {\n          const rm = ar.metrics;\n          const row = document.createElement(\"div\");\n          row.className = \"dfmp-ml-row\";\n          row.innerHTML = `\n            <div class=\"dfmp-ml-left\">\n              <span class=\"dfmp-ml-idx\" style=\"background:#059669;\">环</span>\n              <div class=\"dfmp-ml-info\">\n                <div class=\"dfmp-ml-dist\">环宽 ${esc(formatDiaVal(rm.wallAvg, coordUnit))}</div>\n                <div class=\"dfmp-ml-sub\">内Ø${esc(formatDiaVal(rm.innerDia, coordUnit))} / 外Ø${esc(formatDiaVal(rm.outerDia, coordUnit))}</div>\n              </div>\n            </div>\n          `;\n          frag.appendChild(row);\n        }\n\n        mlBodyEl.innerHTML = \"\";\n        mlBodyEl.appendChild(frag);\n      }\n\n      function renderHud(rect) {\n        if (!pickingActive) {\n          hudEl.classList.remove(\"open\");\n          snapMenu.classList.remove(\"open\");\n          return;\n        }\n        hudEl.classList.add(\"open\");\n        syncModeButtons();\n        const nextPal = getNextPalette();\n        swatchEl.style.background = nextPal.stroke;\n        btnUnit.textContent = coordUnit;\n        const hasAny = Boolean(draftStartMm || circle3Pts.length > 0 || totalSavedCount() > 0);\n        btnUndo.disabled = !hasAny;\n        btnClear.disabled = !hasAny;\n\n        if (isIn3DView) {\n          snapBadgeEl.className = \"dfmp-m-snap\";\n          snapBadgeEl.textContent = \"\";\n          readoutEl.innerHTML = `<span style=\"color:var(--dfmp-warn);font-weight:600;\">当前为 3D 视图</span> · 请切回 2D / Gerber 视图测量`;\n          return;\n        }\n\n        const cursor = bridge.lastCursorMm;\n\n        // Unified Smart Circle Mode HUD\n        if (toolMode === \"circle\") {\n          if (circle3Pts.length > 0) {\n            if (lastCircleEdgeSnap && lastCircleEdgeSnap.snapped && lastCircleEdgeSnap.circle) {\n              snapBadgeEl.className = \"dfmp-m-snap show snap-circle\";\n              snapBadgeEl.textContent = `圆边 · ${lastCircleEdgeSnap.circle.label}`;\n            } else if (lastPadSnap) {\n              snapBadgeEl.className = \"dfmp-m-snap show snap-pad\";\n              snapBadgeEl.textContent = lastPadSnap.kind;\n            } else {\n              snapBadgeEl.className = \"dfmp-m-snap\";\n              snapBadgeEl.textContent = \"\";\n            }\n            const livePt = (lastCircleEdgeSnap && lastCircleEdgeSnap.snapped) ? lastCircleEdgeSnap : (lastPadSnap || cursor);\n            if (circle3Pts.length === 2 && livePt) {\n              const cc = computeCircumcircleMm(circle3Pts[0], circle3Pts[1], livePt);\n              if (cc) {\n                readoutEl.innerHTML =\n                  `<span style=\"color:#d97706;font-weight:700;\">3点测圆(第3点)</span> ` +\n                  `Ø <span class=\"dfmp-m-val\">${esc(formatDiaVal(cc.r * 2, coordUnit))}</span> · ` +\n                  `R <span class=\"dfmp-m-val\">${esc(formatDiaVal(cc.r, coordUnit))}</span>`;\n              } else {\n                readoutEl.innerHTML = `<span style=\"color:#ef4444;font-weight:600;\">三点共线</span> · 请沿圆周移开点第 3 点`;\n              }\n            } else {\n              readoutEl.innerHTML = `<span style=\"color:var(--dfmp-accent);font-weight:700;\">3点测圆 (1/3)</span> · 请点圆周第 2 点（右键撤回）`;\n            }\n            return;\n          }\n\n          if (circleHoverIntent === \"edge\" && lastCircleEdgeSnap && lastCircleEdgeSnap.circle) {\n            snapBadgeEl.className = \"dfmp-m-snap show snap-circle\";\n            snapBadgeEl.textContent = \"圆边 · 点此3点测圆\";\n            const sc = lastCircleEdgeSnap.circle;\n            readoutEl.innerHTML =\n              `<span style=\"color:#d97706;font-weight:700;\">圆边吸附</span> ${esc(sc.label)} ` +\n              `Ø <span class=\"dfmp-m-val\">${esc(formatDiaVal(sc.r * 2, coordUnit))}</span>`;\n            return;\n          }\n\n          if (circleHoverIntent === \"inside\" && hoverCircleStack.length) {\n            const curRing = hoverCircleStack[Math.min(hoverCircleIdx, hoverCircleStack.length - 1)];\n            snapBadgeEl.className = \"dfmp-m-snap show snap-circle\";\n            snapBadgeEl.textContent = hoverCircleStack.length > 1\n              ? `吸圆 ${hoverCircleIdx + 1}/${hoverCircleStack.length} · 滚轮扩环`\n              : `吸圆 · ${curRing.label}`;\n            readoutEl.innerHTML =\n              `<span style=\"color:#0891b2;font-weight:700;\">${esc(curRing.label)}</span> ` +\n              `Ø <span class=\"dfmp-m-val\">${esc(formatDiaVal(curRing.r * 2, coordUnit))}</span> · ` +\n              `R <span class=\"dfmp-m-val\">${esc(formatDiaVal(curRing.r, coordUnit))}</span>`;\n            return;\n          }\n\n          const autoRings = computeAutoConcentricRings(pinnedCircles);\n          if (lastPadSnap) {\n            snapBadgeEl.className = \"dfmp-m-snap show snap-pad\";\n            snapBadgeEl.textContent = `${lastPadSnap.kind} · 点此切测距`;\n          } else if (autoRings.length) {\n            snapBadgeEl.className = \"dfmp-m-snap show snap-pad\";\n            snapBadgeEl.textContent = `环宽 ${formatDiaVal(autoRings[autoRings.length - 1].metrics.wallAvg, coordUnit)}`;\n          } else {\n            snapBadgeEl.className = \"dfmp-m-snap\";\n            snapBadgeEl.textContent = \"\";\n          }\n          if (autoRings.length) {\n            const rm = autoRings[autoRings.length - 1].metrics;\n            readoutEl.innerHTML =\n              `<span style=\"color:#059669;font-weight:700;\">同心圆环</span> 环宽 <span class=\"dfmp-m-val\">${esc(formatDiaVal(rm.wallAvg, coordUnit))}</span> · ` +\n              `内Ø${esc(formatDiaVal(rm.innerDia, coordUnit))}/外Ø${esc(formatDiaVal(rm.outerDia, coordUnit))}`;\n          } else {\n            readoutEl.innerHTML = `点圆内吸圆(滚轮扩环) · 点圆边 3 点测圆 · 点非圆自动切测距`;\n          }\n          return;\n        }\n\n        // Distance Mode HUD\n        const activeEnd = draftStartMm && cursor\n          ? (lastPadSnap\n              ? { x: lastPadSnap.x, y: lastPadSnap.y, snap: \"PAD\", padKind: lastPadSnap.kind }\n              : snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {\n                  autoSnap: snapOrtho,\n                  shiftKey: shiftDown,\n                  altKey: altDown,\n                  rangePx: snapRangePx\n                }))\n          : null;\n\n        const snapKind = activeEnd ? (activeEnd.snap || \"none\") : (lastPadSnap ? \"PAD\" : \"none\");\n        if (snapKind === \"PAD\") {\n          snapBadgeEl.className = \"dfmp-m-snap show snap-pad\";\n          snapBadgeEl.textContent = (activeEnd && activeEnd.padKind) || (lastPadSnap && lastPadSnap.kind) || \"焊盘吸附\";\n        } else if (snapKind === \"H\") {\n          snapBadgeEl.className = \"dfmp-m-snap show snap-h\";\n          snapBadgeEl.textContent = \"水平 0°\";\n        } else if (snapKind === \"V\") {\n          snapBadgeEl.className = \"dfmp-m-snap show snap-v\";\n          snapBadgeEl.textContent = \"垂直 90°\";\n        } else if (snapKind === \"D45\") {\n          snapBadgeEl.className = \"dfmp-m-snap show snap-d\";\n          snapBadgeEl.textContent = \"45° 锁角\";\n        } else {\n          snapBadgeEl.className = \"dfmp-m-snap\";\n          snapBadgeEl.textContent = \"\";\n        }\n\n        if (draftStartMm && activeEnd) {\n          const d = formatCoordData(activeEnd, draftStartMm, coordUnit);\n          readoutEl.innerHTML =\n            `<span style=\"color:${nextPal.stroke};font-weight:700;\">#${nextSeq} 测量中</span> ` +\n            `直线 <span class=\"dfmp-m-val\">${esc(d.distStr)} ${esc(d.unit)}</span> · ` +\n            `ΔX <span class=\"dfmp-m-val\">${esc(d.dxStr)}</span> / ΔY <span class=\"dfmp-m-val\">${esc(d.dyStr)}</span> · ` +\n            `${esc(d.angStr)}`;\n        } else if (cursor) {\n          const pt = lastPadSnap || cursor;\n          const d = formatCoordData(pt, null, coordUnit);\n          const cntNote = measurements.length > 0 ? `已留 ${measurements.length} 条 · ` : \"\";\n          readoutEl.innerHTML =\n            `<span style=\"color:var(--dfmp-accent);font-weight:600;\">${cntNote}点击定 #${nextSeq} 起点</span> · ` +\n            `X <span class=\"dfmp-m-val\">${esc(d.xStr)}</span> Y <span class=\"dfmp-m-val\">${esc(d.yStr)}</span> ${esc(d.unit)}`;\n        } else {\n          readoutEl.textContent = `移动鼠标到 2D 板面，点击定 #${nextSeq} 起点`;\n        }\n      }\n\n      /* ===== SVG Rendering Helpers ===== */\n      function renderPadSnapAnchorSvg(parts, snapObj, bbox, rect, xInv) {\n        if (!snapObj) return;\n        // Minimal crisp snap point marker ONLY — zero pad highlight bounding box!\n        const sp = pcbMmToScreenPx(snapObj.x, snapObj.y, bbox, rect, xInv);\n        if (snapObj.kind === \"圆心\" || snapObj.kind === \"圆盘中心\" || snapObj.kind === \"焊盘中心\") {\n          parts.push(\n            `<circle cx=\"${sp.x.toFixed(1)}\" cy=\"${sp.y.toFixed(1)}\" r=\"5\" fill=\"none\" stroke=\"#10b981\" stroke-width=\"1.8\"/>`,\n            `<line x1=\"${(sp.x - 8).toFixed(1)}\" y1=\"${sp.y.toFixed(1)}\" x2=\"${(sp.x + 8).toFixed(1)}\" y2=\"${sp.y.toFixed(1)}\" stroke=\"#10b981\" stroke-width=\"1.3\"/>`,\n            `<line x1=\"${sp.x.toFixed(1)}\" y1=\"${(sp.y - 8).toFixed(1)}\" x2=\"${sp.x.toFixed(1)}\" y2=\"${(sp.y + 8).toFixed(1)}\" stroke=\"#10b981\" stroke-width=\"1.3\"/>`,\n            `<circle cx=\"${sp.x.toFixed(1)}\" cy=\"${sp.y.toFixed(1)}\" r=\"1.8\" fill=\"#ffffff\"/>`\n          );\n        } else {\n          const s = 4.2;\n          parts.push(\n            `<rect x=\"${(sp.x - s).toFixed(1)}\" y=\"${(sp.y - s).toFixed(1)}\" width=\"${(s * 2).toFixed(1)}\" height=\"${(s * 2).toFixed(1)}\" fill=\"rgba(16,185,129,0.26)\" stroke=\"#10b981\" stroke-width=\"1.8\"/>`,\n            `<circle cx=\"${sp.x.toFixed(1)}\" cy=\"${sp.y.toFixed(1)}\" r=\"1.6\" fill=\"#ffffff\"/>`\n          );\n        }\n      }\n\n      function renderCircleOverlaySvg(parts, circ, opts) {\n        const { bbox, rect, xInv, W, H, color, dashed, tagSub, showPts, alphaFill, placedBoxes, slotIdx, isHighlighted } = opts;\n        const cPx = pcbMmToScreenPx(circ.cx, circ.cy, bbox, rect, xInv);\n        const rPx = Math.abs(pcbMmToScreenPx(circ.cx + circ.r, circ.cy, bbox, rect, xInv).x - cPx.x);\n        if (!Number.isFinite(rPx) || rPx < 0.8) return;\n\n        const dashAttr = dashed ? ` stroke-dasharray=\"6 4\"` : \"\";\n        const fillOp = Number.isFinite(alphaFill) ? alphaFill : 0.12;\n        const sw = isHighlighted ? 3.2 : 2.2;\n        parts.push(\n          `<circle cx=\"${cPx.x.toFixed(1)}\" cy=\"${cPx.y.toFixed(1)}\" r=\"${rPx.toFixed(1)}\" fill=\"${color}\" fill-opacity=\"${fillOp}\" stroke=\"rgba(15,23,42,0.78)\" stroke-width=\"${sw + 2.2}\"/>`,\n          `<circle cx=\"${cPx.x.toFixed(1)}\" cy=\"${cPx.y.toFixed(1)}\" r=\"${rPx.toFixed(1)}\" fill=\"none\" stroke=\"${color}\" stroke-width=\"${sw}\"${dashAttr}/>`\n        );\n\n        const diaAng = CIRCLE_STAGGER_ANGLES[(slotIdx || 0) % CIRCLE_STAGGER_ANGLES.length];\n        const dxR = rPx * Math.cos(diaAng), dyR = rPx * Math.sin(diaAng);\n        const xA = cPx.x - dxR, yA = cPx.y - dyR;\n        const xB = cPx.x + dxR, yB = cPx.y + dyR;\n        if (rPx >= 5) {\n          parts.push(\n            `<line x1=\"${xA.toFixed(1)}\" y1=\"${yA.toFixed(1)}\" x2=\"${xB.toFixed(1)}\" y2=\"${yB.toFixed(1)}\" stroke=\"rgba(15,23,42,0.72)\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>`,\n            `<line x1=\"${xA.toFixed(1)}\" y1=\"${yA.toFixed(1)}\" x2=\"${xB.toFixed(1)}\" y2=\"${yB.toFixed(1)}\" stroke=\"${color}\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>`,\n            `<circle cx=\"${xA.toFixed(1)}\" cy=\"${yA.toFixed(1)}\" r=\"2.6\" fill=\"#ffffff\" stroke=\"${color}\" stroke-width=\"1.4\"/>`,\n            `<circle cx=\"${xB.toFixed(1)}\" cy=\"${yB.toFixed(1)}\" r=\"2.6\" fill=\"#ffffff\" stroke=\"${color}\" stroke-width=\"1.4\"/>`\n          );\n        }\n\n        const cs = Math.min(8, Math.max(4, rPx * 0.25));\n        parts.push(\n          `<line x1=\"${(cPx.x - cs).toFixed(1)}\" y1=\"${cPx.y.toFixed(1)}\" x2=\"${(cPx.x + cs).toFixed(1)}\" y2=\"${cPx.y.toFixed(1)}\" stroke=\"${color}\" stroke-width=\"1.5\"/>`,\n          `<line x1=\"${cPx.x.toFixed(1)}\" y1=\"${(cPx.y - cs).toFixed(1)}\" x2=\"${cPx.x.toFixed(1)}\" y2=\"${(cPx.y + cs).toFixed(1)}\" stroke=\"${color}\" stroke-width=\"1.5\"/>`\n        );\n\n        if (Array.isArray(showPts)) {\n          showPts.forEach((pt, idx) => {\n            const pp = pcbMmToScreenPx(pt.x, pt.y, bbox, rect, xInv);\n            parts.push(\n              `<circle cx=\"${pp.x.toFixed(1)}\" cy=\"${pp.y.toFixed(1)}\" r=\"5\" fill=\"${color}\" stroke=\"#ffffff\" stroke-width=\"1.5\"/>`,\n              `<text x=\"${pp.x.toFixed(1)}\" y=\"${(pp.y + 3.2).toFixed(1)}\" text-anchor=\"middle\" fill=\"#0f172a\" font-size=\"8.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"800\">${idx + 1}</text>`\n            );\n          });\n        }\n\n        const diaTxt = `Ø ${formatDiaVal(circ.r * 2, coordUnit)}${tagSub ? ` · ${tagSub}` : \"\"}`;\n        const approxW = Math.max(88, diaTxt.length * 7.6 + 18);\n        const badgeH = 22;\n        const pos = placeAvoidedBadgeBox(cPx, rPx, approxW, badgeH, W, H, placedBoxes, slotIdx);\n        parts.push(\n          `<line x1=\"${pos.anchorX.toFixed(1)}\" y1=\"${pos.anchorY.toFixed(1)}\" x2=\"${pos.attachX.toFixed(1)}\" y2=\"${pos.attachY.toFixed(1)}\" stroke=\"${color}\" stroke-width=\"1.2\" stroke-dasharray=\"3 2\"/>`,\n          `<circle cx=\"${pos.anchorX.toFixed(1)}\" cy=\"${pos.anchorY.toFixed(1)}\" r=\"2.2\" fill=\"${color}\" stroke=\"#ffffff\" stroke-width=\"1\"/>`,\n          `<rect x=\"${pos.lx.toFixed(1)}\" y=\"${(pos.ly - badgeH).toFixed(1)}\" width=\"${approxW.toFixed(1)}\" height=\"${badgeH}\" rx=\"5\" fill=\"rgba(15,23,42,0.93)\" stroke=\"${color}\" stroke-width=\"1.5\"/>`,\n          `<text x=\"${(pos.lx + approxW / 2).toFixed(1)}\" y=\"${(pos.ly - 6).toFixed(1)}\" text-anchor=\"middle\" fill=\"#ffffff\" font-size=\"11.2\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">${esc(diaTxt)}</text>`\n        );\n      }\n\n      function renderAnnularRingSvg(parts, rm, opts) {\n        if (!rm) return;\n        const { bbox, rect, xInv, W, H, color, placedBoxes, slotIdx } = opts;\n        const ciPx = pcbMmToScreenPx(rm.inner.cx, rm.inner.cy, bbox, rect, xInv);\n        const coPx = pcbMmToScreenPx(rm.outer.cx, rm.outer.cy, bbox, rect, xInv);\n        const riPx = Math.abs(pcbMmToScreenPx(rm.inner.cx + rm.inner.r, rm.inner.cy, bbox, rect, xInv).x - ciPx.x);\n        const roPx = Math.abs(pcbMmToScreenPx(rm.outer.cx + rm.outer.r, rm.outer.cy, bbox, rect, xInv).x - coPx.x);\n        if (!Number.isFinite(roPx) || roPx < 2) return;\n\n        // Even-odd translucent donut shading\n        const donutD =\n          `M ${(coPx.x - roPx).toFixed(1)},${coPx.y.toFixed(1)} ` +\n          `A ${roPx.toFixed(1)},${roPx.toFixed(1)} 0 1,0 ${(coPx.x + roPx).toFixed(1)},${coPx.y.toFixed(1)} ` +\n          `A ${roPx.toFixed(1)},${roPx.toFixed(1)} 0 1,0 ${(coPx.x - roPx).toFixed(1)},${coPx.y.toFixed(1)} Z ` +\n          `M ${(ciPx.x - riPx).toFixed(1)},${ciPx.y.toFixed(1)} ` +\n          `A ${riPx.toFixed(1)},${riPx.toFixed(1)} 0 1,0 ${(ciPx.x + riPx).toFixed(1)},${ciPx.y.toFixed(1)} ` +\n          `A ${riPx.toFixed(1)},${riPx.toFixed(1)} 0 1,0 ${(ciPx.x - riPx).toFixed(1)},${ciPx.y.toFixed(1)} Z`;\n        parts.push(`<path d=\"${donutD}\" fill=\"${color}\" fill-opacity=\"0.20\" fill-rule=\"evenodd\"/>`);\n\n        // Yellow radial wall-thickness callout arrow\n        let callAng = CIRCLE_STAGGER_ANGLES[(slotIdx || 0) % CIRCLE_STAGGER_ANGLES.length];\n        if (rm.ecc >= 0.005) {\n          callAng = Math.atan2(rm.inner.cy - rm.outer.cy, rm.inner.cx - rm.outer.cx);\n          if (xInv) callAng = Math.PI - callAng;\n          callAng = -callAng;\n        }\n        const cosA = Math.cos(callAng), sinA = Math.sin(callAng);\n        const ix = ciPx.x + riPx * cosA, iy = ciPx.y + riPx * sinA;\n        const ox = coPx.x + roPx * cosA, oy = coPx.y + roPx * sinA;\n        parts.push(\n          `<line x1=\"${ix.toFixed(1)}\" y1=\"${iy.toFixed(1)}\" x2=\"${ox.toFixed(1)}\" y2=\"${oy.toFixed(1)}\" stroke=\"rgba(15,23,42,0.88)\" stroke-width=\"4.2\" stroke-linecap=\"round\"/>`,\n          `<line x1=\"${ix.toFixed(1)}\" y1=\"${iy.toFixed(1)}\" x2=\"${ox.toFixed(1)}\" y2=\"${oy.toFixed(1)}\" stroke=\"#fde047\" stroke-width=\"2.1\" stroke-linecap=\"round\"/>`,\n          `<circle cx=\"${ix.toFixed(1)}\" cy=\"${iy.toFixed(1)}\" r=\"3\" fill=\"#fde047\" stroke=\"#0f172a\" stroke-width=\"1.2\"/>`,\n          `<circle cx=\"${ox.toFixed(1)}\" cy=\"${oy.toFixed(1)}\" r=\"3\" fill=\"#fde047\" stroke=\"#0f172a\" stroke-width=\"1.2\"/>`\n        );\n\n        const wallTxt = formatDiaVal(rm.wallAvg, coordUnit);\n        const eccPart = rm.ecc >= 0.005 ? ` (最小${formatDiaVal(rm.wallMin, coordUnit)})` : \"\";\n        const ringTxt = `环宽 ${wallTxt}${eccPart} · 内Ø${formatDiaVal(rm.innerDia, coordUnit)}/外Ø${formatDiaVal(rm.outerDia, coordUnit)}`;\n        const approxW = Math.max(120, ringTxt.length * 7.2 + 18);\n        const badgeH = 22;\n        const pos = placeAvoidedBadgeBox(coPx, roPx, approxW, badgeH, W, H, placedBoxes, slotIdx);\n        parts.push(\n          `<line x1=\"${pos.anchorX.toFixed(1)}\" y1=\"${pos.anchorY.toFixed(1)}\" x2=\"${pos.attachX.toFixed(1)}\" y2=\"${pos.attachY.toFixed(1)}\" stroke=\"${color}\" stroke-width=\"1.3\" stroke-dasharray=\"3 2\"/>`,\n          `<circle cx=\"${pos.anchorX.toFixed(1)}\" cy=\"${pos.anchorY.toFixed(1)}\" r=\"2.5\" fill=\"${color}\" stroke=\"#ffffff\" stroke-width=\"1\"/>`,\n          `<rect x=\"${pos.lx.toFixed(1)}\" y=\"${(pos.ly - badgeH).toFixed(1)}\" width=\"${approxW.toFixed(1)}\" height=\"${badgeH}\" rx=\"5\" fill=\"rgba(15,23,42,0.94)\" stroke=\"${color}\" stroke-width=\"1.6\"/>`,\n          `<text x=\"${(pos.lx + approxW / 2).toFixed(1)}\" y=\"${(pos.ly - 6).toFixed(1)}\" text-anchor=\"middle\" fill=\"#ffffff\" font-size=\"11\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">${esc(ringTxt)}</text>`\n        );\n      }\n\n      function buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, opts) {\n        const { isDraft = false, isHighlighted = false } = opts || {};\n        const pal = getPaletteByIdx(seg.colorIdx);\n        const p0 = pcbMmToScreenPx(seg.start.x, seg.start.y, bbox, rect, xInv);\n        const p1 = pcbMmToScreenPx(seg.end.x, seg.end.y, bbox, rect, xInv);\n        const snap = seg.end.snap || \"none\";\n        const d = formatCoordData(seg.end, seg.start, coordUnit);\n        const lineW = isHighlighted ? 3.4 : (isDraft ? 2.4 : 2.2);\n        const haloW = isHighlighted ? 6.2 : 4.4;\n\n        if (isDraft) {\n          if (snap === \"H\") {\n            parts.push(`<line x1=\"0\" y1=\"${p0.y.toFixed(1)}\" x2=\"${W}\" y2=\"${p0.y.toFixed(1)}\" stroke=\"${pal.guide}\" stroke-width=\"1.2\" stroke-dasharray=\"6 4\"/>`);\n          } else if (snap === \"V\") {\n            parts.push(`<line x1=\"${p0.x.toFixed(1)}\" y1=\"0\" x2=\"${p0.x.toFixed(1)}\" y2=\"${H}\" stroke=\"${pal.guide}\" stroke-width=\"1.2\" stroke-dasharray=\"6 4\"/>`);\n          }\n        }\n\n        const dxPx = Math.abs(p1.x - p0.x);\n        const dyPx = Math.abs(p1.y - p0.y);\n        if (snap === \"none\" || snap === \"D45\" || snap === \"PAD\") {\n          if (dxPx > 16 && dyPx > 16) {\n            const cornerX = p1.x;\n            const cornerY = p0.y;\n            parts.push(\n              `<line x1=\"${p0.x.toFixed(1)}\" y1=\"${p0.y.toFixed(1)}\" x2=\"${cornerX.toFixed(1)}\" y2=\"${cornerY.toFixed(1)}\" stroke=\"${pal.guide}\" stroke-width=\"1.2\" stroke-dasharray=\"4 3\"/>`,\n              `<line x1=\"${cornerX.toFixed(1)}\" y1=\"${cornerY.toFixed(1)}\" x2=\"${p1.x.toFixed(1)}\" y2=\"${p1.y.toFixed(1)}\" stroke=\"${pal.guide}\" stroke-width=\"1.2\" stroke-dasharray=\"4 3\"/>`\n            );\n            if (dxPx > 54 && (isDraft || isHighlighted)) {\n              const mx = (p0.x + cornerX) / 2;\n              const my = cornerY + (p1.y >= p0.y ? -6 : 14);\n              parts.push(`<text x=\"${mx.toFixed(1)}\" y=\"${my.toFixed(1)}\" text-anchor=\"middle\" fill=\"#fde68a\" stroke=\"rgba(15,23,42,0.92)\" stroke-width=\"3\" paint-order=\"stroke\" font-size=\"10.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">ΔX ${esc(d.dxStr)}</text>`);\n            }\n            if (dyPx > 40 && (isDraft || isHighlighted)) {\n              const mx = cornerX + (p1.x >= p0.x ? 8 : -8);\n              const my = (cornerY + p1.y) / 2 + 4;\n              const anchor = p1.x >= p0.x ? \"start\" : \"end\";\n              parts.push(`<text x=\"${mx.toFixed(1)}\" y=\"${my.toFixed(1)}\" text-anchor=\"${anchor}\" fill=\"#bae6fd\" stroke=\"rgba(15,23,42,0.92)\" stroke-width=\"3\" paint-order=\"stroke\" font-size=\"10.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">ΔY ${esc(d.dyStr)}</text>`);\n            }\n          }\n        }\n\n        const dashAttr = isDraft ? ` stroke-dasharray=\"7 4\"` : \"\";\n        parts.push(\n          `<line x1=\"${p0.x.toFixed(1)}\" y1=\"${p0.y.toFixed(1)}\" x2=\"${p1.x.toFixed(1)}\" y2=\"${p1.y.toFixed(1)}\" stroke=\"rgba(15,23,42,0.78)\" stroke-width=\"${haloW}\" stroke-linecap=\"round\"/>`,\n          `<line x1=\"${p0.x.toFixed(1)}\" y1=\"${p0.y.toFixed(1)}\" x2=\"${p1.x.toFixed(1)}\" y2=\"${p1.y.toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"${lineW}\" stroke-linecap=\"round\"${dashAttr}/>`\n        );\n\n        parts.push(\n          `<circle cx=\"${p0.x.toFixed(1)}\" cy=\"${p0.y.toFixed(1)}\" r=\"${isHighlighted ? 6.5 : 5}\" fill=\"${pal.soft}\" stroke=\"${pal.stroke}\" stroke-width=\"1.8\"/>`,\n          `<line x1=\"${(p0.x - 9).toFixed(1)}\" y1=\"${p0.y.toFixed(1)}\" x2=\"${(p0.x + 9).toFixed(1)}\" y2=\"${p0.y.toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"1.4\"/>`,\n          `<line x1=\"${p0.x.toFixed(1)}\" y1=\"${(p0.y - 9).toFixed(1)}\" x2=\"${p0.x.toFixed(1)}\" y2=\"${(p0.y + 9).toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"1.4\"/>`,\n          `<circle cx=\"${p1.x.toFixed(1)}\" cy=\"${p1.y.toFixed(1)}\" r=\"${isHighlighted ? 5.8 : 4.5}\" fill=\"${pal.stroke}\" stroke=\"#ffffff\" stroke-width=\"1.5\"/>`,\n          `<line x1=\"${(p1.x - 9).toFixed(1)}\" y1=\"${p1.y.toFixed(1)}\" x2=\"${(p1.x + 9).toFixed(1)}\" y2=\"${p1.y.toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"1.2\"/>`,\n          `<line x1=\"${p1.x.toFixed(1)}\" y1=\"${(p1.y - 9).toFixed(1)}\" x2=\"${p1.x.toFixed(1)}\" y2=\"${(p1.y + 9).toFixed(1)}\" stroke=\"${pal.stroke}\" stroke-width=\"1.2\"/>`\n        );\n\n        const snapPrefix = snap === \"PAD\" ? `${seg.end.padKind || \"焊盘\"} ` : (snap === \"H\" ? \"水平 \" : (snap === \"V\" ? \"垂直 \" : (snap === \"D45\" ? \"45° \" : \"\")));\n        const idxLbl = `#${seg.seq}`;\n        const valLbl = `${snapPrefix}${d.distStr} ${d.unit}`;\n        const idxW = idxLbl.length * 7.2 + 10;\n        const valW = valLbl.length * 7.4 + 14;\n        const totalW = idxW + valW + 4;\n        const midX = Math.max(totalW / 2 + 8, Math.min(W - totalW / 2 - 8, (p0.x + p1.x) / 2));\n        const midY = Math.max(26, Math.min(H - 16, (p0.y + p1.y) / 2 - 14));\n        const bx = midX - totalW / 2;\n        const by = midY - 13;\n\n        parts.push(\n          `<rect x=\"${bx.toFixed(1)}\" y=\"${by.toFixed(1)}\" width=\"${totalW.toFixed(1)}\" height=\"21\" rx=\"5\" fill=\"rgba(15,23,42,0.93)\" stroke=\"${pal.stroke}\" stroke-width=\"${isHighlighted ? 2.2 : 1.5}\"/>`,\n          `<rect x=\"${(bx + 2).toFixed(1)}\" y=\"${(by + 2).toFixed(1)}\" width=\"${idxW.toFixed(1)}\" height=\"17\" rx=\"3.5\" fill=\"${pal.badgeBg}\"/>`,\n          `<text x=\"${(bx + 2 + idxW / 2).toFixed(1)}\" y=\"${(by + 14).toFixed(1)}\" text-anchor=\"middle\" fill=\"#ffffff\" font-size=\"10.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">${esc(idxLbl)}</text>`,\n          `<text x=\"${(bx + idxW + 4 + valW / 2).toFixed(1)}\" y=\"${(by + 14.5).toFixed(1)}\" text-anchor=\"middle\" fill=\"#ffffff\" font-size=\"11.5\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">${esc(valLbl)}</text>`\n        );\n      }\n\n      async function drawOverlay(forceRefreshBBox) {\n        const mySeq = ++drawSeq;\n        if (isCurrently3D() || !shouldRenderOverlay()) {\n          svgEl.classList.remove(\"open\");\n          svgEl.innerHTML = \"\";\n          if (isCurrently3D()) {\n            hudEl.classList.remove(\"open\");\n            snapMenu.classList.remove(\"open\");\n            listCardEl.classList.remove(\"open\");\n          } else {\n            renderHud(null);\n          }\n          return;\n        }\n\n        const rect = syncSvgRect();\n        if (!rect) {\n          svgEl.classList.remove(\"open\");\n          renderHud(null);\n          return;\n        }\n\n        if (forceRefreshBBox || !cachedCamBBox) {\n          const bb = await bridge.get2DCameraBBox();\n          if (mySeq !== drawSeq || isCurrently3D()) {\n            svgEl.classList.remove(\"open\");\n            svgEl.innerHTML = \"\";\n            return;\n          }\n          if (bb) {\n            cachedCamBBox = bb;\n            isIn3DView = false;\n          } else {\n            enter3DSuspend({ silent: true });\n            return;\n          }\n        }\n\n        svgEl.classList.add(\"open\");\n\n        const bbox = cachedCamBBox;\n        const W = rect.width;\n        const H = rect.height;\n        const pxPerMm = getPxPerMm(rect);\n        const activeSide = bridge.isTopView ? \"T\" : \"B\";\n        const cursor = bridge.lastCursorMm;\n\n        // Self-calibrate X mirror direction from live cursor\n        let xInv = !bridge.isTopView;\n        const spanX = bbox.maxX - bbox.minX;\n        if (cursor && Number.isFinite(cursor.mouseX) && spanX !== 0) {\n          const curRelX = (cursor.mouseX - rect.left) / W;\n          const predNorm = (cursor.x * MM_TO_MIL - bbox.minX) / spanX;\n          const predInv = (bbox.maxX - cursor.x * MM_TO_MIL) / spanX;\n          if (Math.abs(predInv - curRelX) + 0.02 < Math.abs(predNorm - curRelX)) xInv = true;\n          else if (Math.abs(predNorm - curRelX) + 0.02 < Math.abs(predInv - curRelX)) xInv = false;\n        } else {\n          xInv = lastXInverted;\n        }\n        lastXInverted = xInv;\n\n        const cIdx = getCircleIndex();\n        const pIdx = getPadIndex();\n\n        // Update live pad snap & smart circle intent BEFORE rendering HUD\n        lastPadSnap = (pickingActive && cursor)\n          ? snapToPadMm(pIdx, cursor.x, cursor.y, activeSide, pxPerMm, {\n              enabled: snapPad,\n              altKey: altDown,\n              rangePx: snapRangePx,\n              centerPx: snapCircleCenterPx,\n              originMm: (toolMode === \"dist\" && draftStartMm) ? draftStartMm : null,\n              snapOrtho: snapOrtho && !altDown\n            })\n          : null;\n\n        if (pickingActive && toolMode === \"circle\" && cursor) {\n          if (circle3Pts.length > 0) {\n            circleHoverIntent = \"3pt\";\n            hoverCircleStack = [];\n            hoverCircleAnchor = null;\n            lastCircleEdgeSnap = snapToCircleEdgeMm(cIdx, cursor.x, cursor.y, activeSide, pxPerMm, {\n              autoSnap: snapCircleEdge,\n              altKey: altDown,\n              rangePx: snapRangePx\n            });\n          } else {\n            const edgeProbe = snapToCircleEdgeMm(cIdx, cursor.x, cursor.y, activeSide, pxPerMm, {\n              autoSnap: true,\n              altKey: false,\n              rangePx: snapRangePx\n            });\n            const rawStack = findCircleRingsAtMm(cIdx, cursor.x, cursor.y, activeSide, pxPerMm)\n              .filter((c) => !(c.layer === \"OUTLINE\" && c.r * pxPerMm > Math.min(W, H) * 0.45));\n\n            const base = rawStack.length ? rawStack[0] : null;\n            const baseDistPx = base ? Math.hypot(cursor.x - base.cx, cursor.y - base.cy) * pxPerMm : Infinity;\n            const baseRPx = base ? base.r * pxPerMm : 0;\n            const baseCoreLimitPx = baseRPx <= 26 ? (baseRPx + 4) : (baseRPx - Math.min(6.0, baseRPx * 0.10));\n            const inSmallViaCore = Boolean(base && (!base.isArc || base.layer === \"OUTLINE\") && baseRPx <= 26 && baseDistPx <= baseCoreLimitPx);\n\n            let isEdgeZone = false;\n            const rimBandPx = Math.max(4, Math.min(14, snapRangePx));\n            if (!inSmallViaCore && edgeProbe && edgeProbe.snapped && edgeProbe.circle) {\n              const ec = edgeProbe.circle;\n              const eDistPx = Math.hypot(cursor.x - ec.cx, cursor.y - ec.cy) * pxPerMm;\n              const eRPx = ec.r * pxPerMm;\n              const eErrPx = Math.abs(eDistPx - eRPx);\n              const innerRimBand = eRPx > 26 ? Math.min(rimBandPx * 0.75, eRPx * 0.12) : 0;\n              const isOutsideRim = eDistPx > eRPx && eErrPx <= rimBandPx;\n              const isInsideRim = eDistPx <= eRPx && innerRimBand > 0 && eErrPx <= innerRimBand;\n              const isOpenArcRim = ec.isArc && ec.layer !== \"OUTLINE\" && eErrPx <= rimBandPx;\n              if (isOutsideRim || isInsideRim || isOpenArcRim) isEdgeZone = true;\n            }\n\n            if (isEdgeZone) {\n              circleHoverIntent = \"edge\";\n              hoverCircleStack = [];\n              hoverCircleAnchor = null;\n              lastCircleEdgeSnap = (snapCircleEdge && !altDown)\n                ? edgeProbe\n                : { x: cursor.x, y: cursor.y, snapped: false, circle: edgeProbe.circle };\n            } else if (base && (!base.isArc || base.layer === \"OUTLINE\") && baseDistPx <= baseRPx + (baseRPx <= 26 ? 4 : 1)) {\n              circleHoverIntent = \"inside\";\n              lastCircleEdgeSnap = null;\n              const movedTarget = !hoverCircleAnchor || Math.hypot(base.cx - hoverCircleAnchor.cx, base.cy - hoverCircleAnchor.cy) > 0.08;\n              hoverCircleStack = rawStack;\n              if (movedTarget) {\n                hoverCircleAnchor = { cx: base.cx, cy: base.cy };\n                hoverCircleIdx = 0;\n              } else {\n                hoverCircleIdx = Math.max(0, Math.min(rawStack.length - 1, hoverCircleIdx));\n              }\n            } else {\n              circleHoverIntent = \"none\";\n              hoverCircleStack = [];\n              hoverCircleIdx = 0;\n              hoverCircleAnchor = null;\n              lastCircleEdgeSnap = null;\n            }\n          }\n        } else {\n          circleHoverIntent = \"none\";\n          hoverCircleStack = [];\n          hoverCircleAnchor = null;\n          lastCircleEdgeSnap = null;\n        }\n\n        renderHud(rect);\n\n        const parts = [];\n        const placedBoxes = collectObstacleBoxes(rect);\n        let nextSlotIdx = 0;\n\n        // 1. Saved annotations (multi-color distance lines + pinned circles + automatic concentric annular rings!)\n        if (annotationsVisible) {\n          for (const seg of measurements) {\n            buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, {\n              isDraft: false,\n              isHighlighted: hoverHighlightId === seg.id\n            });\n          }\n          if (pinnedCircles.length) {\n            for (const pc of pinnedCircles) {\n              renderCircleOverlaySvg(parts, pc, {\n                bbox, rect, xInv, W, H,\n                color: pc.color,\n                dashed: false,\n                tagSub: pc.label || \"\",\n                showPts: pc.pts || null,\n                alphaFill: 0.11,\n                placedBoxes,\n                slotIdx: nextSlotIdx++,\n                isHighlighted: hoverHighlightId === pc.id\n              });\n            }\n            const autoRings = computeAutoConcentricRings(pinnedCircles);\n            for (const ar of autoRings) {\n              renderAnnularRingSvg(parts, ar.metrics, {\n                bbox, rect, xInv, W, H,\n                color: ar.color || \"#10b981\",\n                placedBoxes,\n                slotIdx: nextSlotIdx++\n              });\n            }\n          }\n        }\n\n        // 2. Active picking graphics\n        if (pickingActive) {\n          if (toolMode === \"circle\") {\n            if (circle3Pts.length > 0 || circleHoverIntent === \"edge\") {\n              const livePt = (lastCircleEdgeSnap && lastCircleEdgeSnap.snapped)\n                ? lastCircleEdgeSnap\n                : (lastPadSnap || cursor);\n\n              if (lastCircleEdgeSnap && lastCircleEdgeSnap.circle) {\n                const sc = lastCircleEdgeSnap.circle;\n                const scPx = pcbMmToScreenPx(sc.cx, sc.cy, bbox, rect, xInv);\n                const srPx = Math.abs(pcbMmToScreenPx(sc.cx + sc.r, sc.cy, bbox, rect, xInv).x - scPx.x);\n                if (srPx >= 2 && srPx < W * 1.5) {\n                  parts.push(`<circle cx=\"${scPx.x.toFixed(1)}\" cy=\"${scPx.y.toFixed(1)}\" r=\"${srPx.toFixed(1)}\" fill=\"none\" stroke=\"rgba(251,191,36,0.52)\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/>`);\n                }\n              }\n              if (!(lastCircleEdgeSnap && lastCircleEdgeSnap.snapped) && lastPadSnap) {\n                renderPadSnapAnchorSvg(parts, lastPadSnap, bbox, rect, xInv);\n              }\n              if (circle3Pts.length === 2 && livePt) {\n                const cc = computeCircumcircleMm(circle3Pts[0], circle3Pts[1], livePt);\n                if (cc) {\n                  renderCircleOverlaySvg(parts, cc, {\n                    bbox, rect, xInv, W, H,\n                    color: \"#fbbf24\",\n                    dashed: true,\n                    tagSub: \"3点预览\",\n                    showPts: [...circle3Pts, livePt],\n                    alphaFill: 0.14,\n                    placedBoxes,\n                    slotIdx: nextSlotIdx++\n                  });\n                } else {\n                  const p1 = pcbMmToScreenPx(circle3Pts[0].x, circle3Pts[0].y, bbox, rect, xInv);\n                  const p2 = pcbMmToScreenPx(circle3Pts[1].x, circle3Pts[1].y, bbox, rect, xInv);\n                  const p3 = pcbMmToScreenPx(livePt.x, livePt.y, bbox, rect, xInv);\n                  parts.push(`<polyline points=\"${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}\" fill=\"none\" stroke=\"#f87171\" stroke-width=\"1.8\" stroke-dasharray=\"4 3\"/>`);\n                }\n              } else if (circle3Pts.length === 1 && livePt) {\n                const p1 = pcbMmToScreenPx(circle3Pts[0].x, circle3Pts[0].y, bbox, rect, xInv);\n                const p2 = pcbMmToScreenPx(livePt.x, livePt.y, bbox, rect, xInv);\n                parts.push(`<line x1=\"${p1.x.toFixed(1)}\" y1=\"${p1.y.toFixed(1)}\" x2=\"${p2.x.toFixed(1)}\" y2=\"${p2.y.toFixed(1)}\" stroke=\"#fbbf24\" stroke-width=\"1.6\" stroke-dasharray=\"5 3\"/>`);\n              }\n\n              circle3Pts.forEach((pt, idx) => {\n                const pp = pcbMmToScreenPx(pt.x, pt.y, bbox, rect, xInv);\n                parts.push(\n                  `<circle cx=\"${pp.x.toFixed(1)}\" cy=\"${pp.y.toFixed(1)}\" r=\"5.5\" fill=\"#fbbf24\" stroke=\"#ffffff\" stroke-width=\"1.6\"/>`,\n                  `<text x=\"${pp.x.toFixed(1)}\" y=\"${(pp.y + 3.2).toFixed(1)}\" text-anchor=\"middle\" fill=\"#0f172a\" font-size=\"9\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"800\">${idx + 1}</text>`\n                );\n              });\n\n              if (livePt) {\n                const cp = pcbMmToScreenPx(livePt.x, livePt.y, bbox, rect, xInv);\n                if (lastCircleEdgeSnap && lastCircleEdgeSnap.snapped) {\n                  const s = 6.5;\n                  parts.push(\n                    `<polygon points=\"${cp.x.toFixed(1)},${(cp.y - s).toFixed(1)} ${(cp.x + s).toFixed(1)},${cp.y.toFixed(1)} ${cp.x.toFixed(1)},${(cp.y + s).toFixed(1)} ${(cp.x - s).toFixed(1)},${cp.y.toFixed(1)}\" fill=\"rgba(251,191,36,0.34)\" stroke=\"#fbbf24\" stroke-width=\"2\"/>`,\n                    `<circle cx=\"${cp.x.toFixed(1)}\" cy=\"${cp.y.toFixed(1)}\" r=\"2\" fill=\"#ffffff\"/>`\n                  );\n                } else if (!lastPadSnap) {\n                  parts.push(\n                    `<circle cx=\"${cp.x.toFixed(1)}\" cy=\"${cp.y.toFixed(1)}\" r=\"5\" fill=\"none\" stroke=\"#fbbf24\" stroke-width=\"1.6\"/>`,\n                    `<line x1=\"${(cp.x - 9).toFixed(1)}\" y1=\"${cp.y.toFixed(1)}\" x2=\"${(cp.x + 9).toFixed(1)}\" y2=\"${cp.y.toFixed(1)}\" stroke=\"#fbbf24\" stroke-width=\"1.2\"/>`,\n                    `<line x1=\"${cp.x.toFixed(1)}\" y1=\"${(cp.y - 9).toFixed(1)}\" x2=\"${cp.x.toFixed(1)}\" y2=\"${(cp.y + 9).toFixed(1)}\" stroke=\"#fbbf24\" stroke-width=\"1.2\"/>`\n                  );\n                }\n              }\n            } else if (circleHoverIntent === \"inside\" && hoverCircleStack.length) {\n              for (let i = 0; i < hoverCircleStack.length; i++) {\n                if (i === hoverCircleIdx) continue;\n                const rc = hoverCircleStack[i];\n                const cPx = pcbMmToScreenPx(rc.cx, rc.cy, bbox, rect, xInv);\n                const rPx = Math.abs(pcbMmToScreenPx(rc.cx + rc.r, rc.cy, bbox, rect, xInv).x - cPx.x);\n                if (rPx >= 1.5 && rPx < W * 1.5) {\n                  parts.push(`<circle cx=\"${cPx.x.toFixed(1)}\" cy=\"${cPx.y.toFixed(1)}\" r=\"${rPx.toFixed(1)}\" fill=\"none\" stroke=\"rgba(103,232,249,0.38)\" stroke-width=\"1.2\" stroke-dasharray=\"4 3\"/>`);\n                }\n              }\n              const activeCirc = hoverCircleStack[Math.min(hoverCircleIdx, hoverCircleStack.length - 1)];\n              const subTag = hoverCircleStack.length > 1\n                ? `${activeCirc.label} ${hoverCircleIdx + 1}/${hoverCircleStack.length}`\n                : activeCirc.label;\n              renderCircleOverlaySvg(parts, activeCirc, {\n                bbox, rect, xInv, W, H,\n                color: \"#22d3ee\",\n                dashed: false,\n                tagSub: subTag,\n                alphaFill: 0.18,\n                placedBoxes,\n                slotIdx: nextSlotIdx++\n              });\n            } else if (cursor) {\n              if (lastPadSnap) {\n                renderPadSnapAnchorSvg(parts, lastPadSnap, bbox, rect, xInv);\n              } else {\n                const cp = pcbMmToScreenPx(cursor.x, cursor.y, bbox, rect, xInv);\n                parts.push(\n                  `<circle cx=\"${cp.x.toFixed(1)}\" cy=\"${cp.y.toFixed(1)}\" r=\"5\" fill=\"none\" stroke=\"rgba(249,115,22,0.8)\" stroke-width=\"1.5\"/>`,\n                  `<line x1=\"${(cp.x - 9).toFixed(1)}\" y1=\"${cp.y.toFixed(1)}\" x2=\"${(cp.x + 9).toFixed(1)}\" y2=\"${cp.y.toFixed(1)}\" stroke=\"rgba(249,115,22,0.65)\" stroke-width=\"1.1\"/>`,\n                  `<line x1=\"${cp.x.toFixed(1)}\" y1=\"${(cp.y - 9).toFixed(1)}\" x2=\"${cp.x.toFixed(1)}\" y2=\"${(cp.y + 9).toFixed(1)}\" stroke=\"rgba(249,115,22,0.65)\" stroke-width=\"1.1\"/>`\n                );\n              }\n            }\n          } else {\n            // Distance picking mode\n            const nextPal = getNextPalette();\n            if (!draftStartMm) {\n              if (cursor) {\n                const aimPt = lastPadSnap || cursor;\n                if (lastPadSnap) renderPadSnapAnchorSvg(parts, lastPadSnap, bbox, rect, xInv);\n                const cp = pcbMmToScreenPx(aimPt.x, aimPt.y, bbox, rect, xInv);\n                const d = formatCoordData(aimPt, null, coordUnit);\n                const lbl = lastPadSnap\n                  ? `${lastPadSnap.kind} · ${d.xStr}, ${d.yStr} ${d.unit}`\n                  : `#${nextSeq}  X ${d.xStr}  Y ${d.yStr} ${d.unit}`;\n                const strokeCol = lastPadSnap ? \"#10b981\" : nextPal.stroke;\n                const guideCol = lastPadSnap ? \"rgba(16,185,129,0.34)\" : nextPal.guide;\n                const boxW = lbl.length * 7.0 + 16;\n                const lx = Math.min(W - boxW - 10, Math.max(10, cp.x + 14));\n                const ly = Math.max(26, cp.y - 14);\n                parts.push(\n                  `<line x1=\"0\" y1=\"${cp.y.toFixed(1)}\" x2=\"${W}\" y2=\"${cp.y.toFixed(1)}\" stroke=\"${guideCol}\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/>`,\n                  `<line x1=\"${cp.x.toFixed(1)}\" y1=\"0\" x2=\"${cp.x.toFixed(1)}\" y2=\"${H}\" stroke=\"${guideCol}\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/>`,\n                  lastPadSnap ? \"\" : `<circle cx=\"${cp.x.toFixed(1)}\" cy=\"${cp.y.toFixed(1)}\" r=\"4.5\" fill=\"none\" stroke=\"${strokeCol}\" stroke-width=\"1.8\"/>`,\n                  `<rect x=\"${lx.toFixed(1)}\" y=\"${(ly - 15).toFixed(1)}\" width=\"${boxW.toFixed(1)}\" height=\"20\" rx=\"4\" fill=\"rgba(15,23,42,0.9)\" stroke=\"${strokeCol}\" stroke-width=\"1.1\"/>`,\n                  `<text x=\"${(lx + 8).toFixed(1)}\" y=\"${(ly - 1).toFixed(1)}\" fill=\"#f8fafc\" font-size=\"11\" font-family=\"Consolas,Menlo,monospace\" font-weight=\"700\">${esc(lbl)}</text>`\n                );\n              }\n            } else {\n              const endObj = cursor\n                ? (lastPadSnap\n                    ? { x: lastPadSnap.x, y: lastPadSnap.y, snap: \"PAD\", padKind: lastPadSnap.kind }\n                    : snapMeasurePointMm(draftStartMm, cursor, pxPerMm, {\n                        autoSnap: snapOrtho,\n                        shiftKey: shiftDown,\n                        altKey: altDown,\n                        rangePx: snapRangePx\n                      }))\n                : null;\n              if (lastPadSnap) renderPadSnapAnchorSvg(parts, lastPadSnap, bbox, rect, xInv);\n              if (endObj) {\n                buildSegmentSvg(\n                  parts,\n                  { seq: nextSeq, colorIdx: nextSeq - 1, start: draftStartMm, end: endObj },\n                  bbox, rect, xInv, W, H,\n                  { isDraft: true, isHighlighted: false }\n                );\n              } else {\n                const p0 = pcbMmToScreenPx(draftStartMm.x, draftStartMm.y, bbox, rect, xInv);\n                parts.push(`<circle cx=\"${p0.x.toFixed(1)}\" cy=\"${p0.y.toFixed(1)}\" r=\"6\" fill=\"${nextPal.soft}\" stroke=\"${nextPal.stroke}\" stroke-width=\"1.8\"/>`);\n              }\n            }\n          }\n        }\n\n        svgEl.innerHTML = parts.join(\"\");\n      }\n\n      function scheduleDraw(refreshBBox) {\n        if (isCurrently3D()) return;\n        if (refreshBBox) {\n          if (bboxRaf) return;\n          bboxRaf = requestAnimationFrame(() => {\n            bboxRaf = 0;\n            drawOverlay(true);\n          });\n        } else {\n          if (renderRaf) return;\n          renderRaf = requestAnimationFrame(() => {\n            renderRaf = 0;\n            drawOverlay(false);\n          });\n        }\n      }\n\n      /* ===== ERP 2D <-> 3D Clean Handoff (Zero getBBox Errors in 3D!) ===== */\n      function enter3DSuspend(opts) {\n        const { silent = false } = opts || {};\n        const wasPicking = pickingActive;\n        const savedCnt = totalSavedCount();\n        const wasAlready3D = isIn3DView && !wasPicking && !svgEl.classList.contains(\"open\") && !hudEl.classList.contains(\"open\") && !listCardEl.classList.contains(\"open\");\n\n        clearModeSettleTimers();\n        if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }\n        if (bboxRaf) { cancelAnimationFrame(bboxRaf); bboxRaf = 0; }\n        drawSeq++;\n\n        isIn3DView = true;\n        cachedCamBBox = null;\n        pickingActive = false;\n        draftStartMm = null;\n        circle3Pts = [];\n        hoverCircleStack = [];\n        hoverCircleAnchor = null;\n        circleHoverIntent = \"none\";\n        lastCircleEdgeSnap = null;\n        lastPadSnap = null;\n        pointerDownPos = null;\n        rightDownPos = null;\n        shiftDown = false;\n        altDown = false;\n\n        const canvas = bridge.getCanvas();\n        if (canvas && canvas.style.cursor === \"crosshair\") canvas.style.cursor = \"\";\n\n        svgEl.classList.remove(\"open\");\n        svgEl.innerHTML = \"\";\n        hudEl.classList.remove(\"open\");\n        snapMenu.classList.remove(\"open\");\n        listCardEl.classList.remove(\"open\");\n\n        updateDockBadge();\n        if (!silent && !wasAlready3D && (wasPicking || savedCnt > 0)) {\n          if (savedCnt > 0) {\n            ui.toast(`已切至 3D 视图，2D 测量已自动暂停（已保留 ${savedCnt} 条标注，切回 2D 自动恢复）`, 3000);\n          } else {\n            ui.toast(\"已切至 3D 视图，2D 测量已自动退出\", 2200);\n          }\n        }\n      }\n\n      function onReturnTo2D() {\n        clearModeSettleTimers();\n        isIn3DView = false;\n        cachedCamBBox = null;\n        syncListCard();\n        if (totalSavedCount() > 0 && annotationsVisible) {\n          modeSettleTimers.push(setTimeout(() => { if (!isCurrently3D()) scheduleDraw(true); }, 90));\n          modeSettleTimers.push(setTimeout(() => { if (!isCurrently3D()) scheduleDraw(true); }, 260));\n        }\n      }\n\n      /* ===== Actions ===== */\n      async function activatePicking() {\n        if (!bridge.bus || !bridge.getCanvas()) {\n          ui.toast(\"3D 引擎尚未就绪，请等待页面加载完成\");\n          return;\n        }\n        clearModeSettleTimers();\n        const res = await bridge.ensure2DMode();\n        if (!res.bbox) {\n          ui.toast(\"未能切换至 2D 视图，请先手动点击页面顶部的「2D」按钮后再测量\", 3200);\n          return;\n        }\n        cachedCamBBox = res.bbox;\n        isIn3DView = false;\n        await bridge.rpc(\"/engine/measure/deactive\", { clearContent: true }, 400).catch(() => {});\n\n        pickingActive = true;\n        annotationsVisible = true;\n        draftStartMm = null;\n        circle3Pts = [];\n        pointerDownPos = null;\n        rightDownPos = null;\n        snapMenu.classList.remove(\"open\");\n\n        const canvas = bridge.getCanvas();\n        if (canvas) canvas.style.cursor = \"crosshair\";\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(true);\n\n        if (res.switched) {\n          ui.toast(\"已同步切至 2D 视图：支持测距 / 智能测圆 / 焊盘边缘吸附（切回 3D 自动暂停）\");\n        } else {\n          ui.toast(\"2D 智能测量已开启：按 D 切换测距/测圆，右键逐级撤回，Esc 结束取点\");\n        }\n      }\n\n      async function deactivatePicking(opts) {\n        const { clearAll = false, silent = false } = opts || {};\n        pickingActive = false;\n        draftStartMm = null;\n        circle3Pts = [];\n        hoverCircleStack = [];\n        hoverCircleAnchor = null;\n        circleHoverIntent = \"none\";\n        lastCircleEdgeSnap = null;\n        lastPadSnap = null;\n        pointerDownPos = null;\n        rightDownPos = null;\n        snapMenu.classList.remove(\"open\");\n        const canvas = bridge.getCanvas();\n        if (canvas && canvas.style.cursor === \"crosshair\") canvas.style.cursor = \"\";\n        if (clearAll) {\n          measurements = [];\n          pinnedCircles = [];\n          nextSeq = 1;\n          nextOrder = 1;\n          hoverHighlightId = null;\n        }\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(false);\n        if (!silent) {\n          const cnt = totalSavedCount();\n          ui.toast(\n            cnt > 0\n              ? `已结束取点（画布保留 ${cnt} 条标注，随时可点「清空」）`\n              : \"已退出测量模式\"\n          );\n        }\n      }\n\n      function removeMeasurement(id) {\n        measurements = measurements.filter((m) => m.id !== id);\n        if (hoverHighlightId === id) hoverHighlightId = null;\n        if (measurements.length === 0) nextSeq = 1;\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(false);\n      }\n\n      function removeCircle(id) {\n        pinnedCircles = pinnedCircles.filter((c) => c.id !== id);\n        if (hoverHighlightId === id) hoverHighlightId = null;\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(false);\n      }\n\n      function clearAllMeasurements() {\n        draftStartMm = null;\n        circle3Pts = [];\n        measurements = [];\n        pinnedCircles = [];\n        nextSeq = 1;\n        nextOrder = 1;\n        hoverHighlightId = null;\n        updateDockBadge();\n        syncListCard();\n        scheduleDraw(false);\n        ui.toast(\"已清空全部测量标注\");\n      }\n\n      function undoLast() {\n        if (toolMode === \"circle\" && circle3Pts.length > 0) {\n          circle3Pts.pop();\n          scheduleDraw(false);\n          ui.toast(circle3Pts.length ? `已撤回 1 个圆周点（当前 ${circle3Pts.length}/3）` : \"已撤回 3 点取点\");\n          return;\n        }\n        if (draftStartMm) {\n          draftStartMm = null;\n          scheduleDraw(false);\n          ui.toast(\"已撤回当前未完成起点\");\n          return;\n        }\n        const lastM = measurements.length ? measurements[measurements.length - 1] : null;\n        const lastC = pinnedCircles.length ? pinnedCircles[pinnedCircles.length - 1] : null;\n        if (lastM && (!lastC || (lastM.order || 0) >= (lastC.order || 0))) {\n          measurements.pop();\n          if (measurements.length === 0) nextSeq = 1;\n          updateDockBadge();\n          syncListCard();\n          scheduleDraw(false);\n          ui.toast(`已撤回测距 #${lastM.seq}`);\n          return;\n        }\n        if (lastC) {\n          pinnedCircles.pop();\n          updateDockBadge();\n          syncListCard();\n          scheduleDraw(false);\n          ui.toast(`已撤回圆标注（${lastC.label || \"圆\"}）`);\n        }\n      }\n\n      /* ===== Button & Dropdown Bindings ===== */\n      btnModeDist.addEventListener(\"click\", () => setToolMode(\"dist\"));\n      btnModeCircle.addEventListener(\"click\", () => setToolMode(\"circle\"));\n\n      btnUnit.addEventListener(\"click\", () => {\n        coordUnit = coordUnit === \"mm\" ? \"mil\" : \"mm\";\n        storage.set(\"unit\", coordUnit);\n        syncListCard();\n        scheduleDraw(false);\n      });\n\n      btnSnap.addEventListener(\"click\", (e) => {\n        e.stopPropagation();\n        snapMenu.classList.toggle(\"open\");\n      });\n      snapMenu.addEventListener(\"pointerdown\", (e) => e.stopPropagation());\n      function onDocPointerDown(e) {\n        if (!snapMenu.classList.contains(\"open\")) return;\n        if (snapWrap && !snapWrap.contains(e.target)) {\n          snapMenu.classList.remove(\"open\");\n        }\n      }\n      document.addEventListener(\"pointerdown\", onDocPointerDown, true);\n\n      chkOrtho.addEventListener(\"change\", () => {\n        snapOrtho = !!chkOrtho.checked;\n        storage.set(\"snapOrtho\", snapOrtho);\n        syncSnapDropdownUi();\n        scheduleDraw(false);\n        ui.toast(snapOrtho ? \"已开启正交自动吸附（Alt 临时自由角度）\" : \"已关闭正交吸附（Shift 仍可临时锁角）\");\n      });\n\n      chkCircle.addEventListener(\"change\", () => {\n        snapCircleEdge = !!chkCircle.checked;\n        storage.set(\"snapCircleEdge\", snapCircleEdge);\n        syncSnapDropdownUi();\n        scheduleDraw(false);\n        ui.toast(snapCircleEdge ? \"已开启圆边磁力吸附（点圆边自动 3 点测圆）\" : \"已关闭圆边吸附\");\n      });\n\n      chkPad.addEventListener(\"change\", () => {\n        snapPad = !!chkPad.checked;\n        storage.set(\"snapPad\", snapPad);\n        syncSnapDropdownUi();\n        scheduleDraw(false);\n        ui.toast(snapPad ? \"已开启焊盘吸附（边缘连续吸附 / 角点 / 圆心）\" : \"已关闭焊盘吸附\");\n      });\n\n      rngSnapRange.addEventListener(\"input\", () => {\n        snapRangePx = Math.max(3, Math.min(24, Math.round(Number(rngSnapRange.value) || 8)));\n        storage.set(\"snapRangePx\", snapRangePx);\n        syncSnapDropdownUi();\n        scheduleDraw(false);\n      });\n\n      rngSnapCenter.addEventListener(\"input\", () => {\n        snapCircleCenterPx = Math.max(4, Math.min(36, Math.round(Number(rngSnapCenter.value) || 14)));\n        storage.set(\"snapCircleCenterPx\", snapCircleCenterPx);\n        syncSnapDropdownUi();\n        scheduleDraw(false);\n      });\n\n      btnUndo.addEventListener(\"click\", () => undoLast());\n      btnClear.addEventListener(\"click\", () => clearAllMeasurements());\n      btnExit.addEventListener(\"click\", () => deactivatePicking({ clearAll: false }));\n\n      btnMlVis.addEventListener(\"click\", () => {\n        annotationsVisible = !annotationsVisible;\n        syncListCard();\n        scheduleDraw(false);\n      });\n      btnMlCollapse.addEventListener(\"click\", () => {\n        listCollapsed = !listCollapsed;\n        syncListCard();\n      });\n      btnMlClearAll.addEventListener(\"click\", () => clearAllMeasurements());\n\n      /* ===== Canvas & Keyboard Listeners (Zero-Interference in 3D!) ===== */\n      let rightClickUndoAt = 0;\n\n      function onCanvasPointerDown(e) {\n        if (!pickingActive || isCurrently3D()) return;\n        snapMenu.classList.remove(\"open\");\n        if (e.button === 0) {\n          pointerDownPos = { x: e.clientX, y: e.clientY };\n        } else if (e.button === 2) {\n          rightDownPos = { x: e.clientX, y: e.clientY };\n        }\n      }\n\n      function reportConcentricRingHint() {\n        const rings = computeAutoConcentricRings(pinnedCircles);\n        const lastIdx = pinnedCircles.length - 1;\n        const hit = rings.find((r) => r.inner._origIdx === lastIdx || r.outer._origIdx === lastIdx);\n        if (!hit) return \"\";\n        const m = hit.metrics;\n        const eccNote = m.ecc >= 0.005 ? ` (最小 ${formatDiaVal(m.wallMin, coordUnit)})` : \"\";\n        return ` · 自动算得同心环宽 ${formatDiaVal(m.wallAvg, coordUnit)}${eccNote}`;\n      }\n\n      function onCanvasPointerUp(e) {\n        if (!pickingActive || isCurrently3D()) {\n          pointerDownPos = null;\n          rightDownPos = null;\n          return;\n        }\n\n        // Right-click (without drag): step-by-step undo!\n        if (e.button === 2 && rightDownPos) {\n          const movedR = Math.hypot(e.clientX - rightDownPos.x, e.clientY - rightDownPos.y);\n          rightDownPos = null;\n          if (movedR < 5 && (circle3Pts.length > 0 || draftStartMm || totalSavedCount() > 0)) {\n            rightClickUndoAt = Date.now();\n            undoLast();\n          }\n          return;\n        }\n\n        if (e.button !== 0 || !pointerDownPos) return;\n        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);\n        pointerDownPos = null;\n        if (moved >= 5 || isCurrently3D()) return;\n\n        const cursor = bridge.lastCursorMm;\n        if (!cursor) return;\n        const rect = syncSvgRect();\n        const pxPerMm = getPxPerMm(rect);\n        const activeSide = bridge.isTopView ? \"T\" : \"B\";\n        const useAlt = e.altKey || altDown;\n\n        // Smart Circle Mode\n        if (toolMode === \"circle\") {\n          if (circle3Pts.length > 0 || circleHoverIntent === \"edge\") {\n            const cIdx = getCircleIndex();\n            const edgePt = snapToCircleEdgeMm(cIdx, cursor.x, cursor.y, activeSide, pxPerMm, {\n              autoSnap: snapCircleEdge,\n              altKey: useAlt,\n              rangePx: snapRangePx\n            });\n            const usePad = (!edgePt.snapped && snapPad && !useAlt) ? lastPadSnap : null;\n            const picked = edgePt.snapped\n              ? { x: edgePt.x, y: edgePt.y, snapped: true, layerLabel: edgePt.circle ? edgePt.circle.label : \"\" }\n              : (usePad\n                  ? { x: usePad.x, y: usePad.y, snapped: true, layerLabel: usePad.kind }\n                  : { x: cursor.x, y: cursor.y, snapped: false, layerLabel: \"\" });\n            if (circle3Pts.length < 2) {\n              circle3Pts.push(picked);\n              scheduleDraw(false);\n            } else {\n              const cc = computeCircumcircleMm(circle3Pts[0], circle3Pts[1], picked);\n              if (!cc) {\n                ui.toast(\"三点几乎共线，请换一个圆周位置点第 3 点\");\n                return;\n              }\n              const allPts = [...circle3Pts, picked];\n              const snapLabel = allPts.find((p) => p.layerLabel)?.layerLabel;\n              const rec = {\n                id: `c_${Date.now()}_${nextOrder}`,\n                order: nextOrder++,\n                cx: cc.cx, cy: cc.cy, r: cc.r,\n                color: CIRCLE_PALETTE[pinnedCircles.length % CIRCLE_PALETTE.length],\n                mode: \"3pt\",\n                label: snapLabel ? `3点·${snapLabel}` : \"3点圆\",\n                pts: allPts\n              };\n              pinnedCircles.push(rec);\n              circle3Pts = [];\n              annotationsVisible = true;\n              updateDockBadge();\n              syncListCard();\n              scheduleDraw(false);\n              ui.toast(`3点定圆：Ø ${formatDiaVal(cc.r * 2, coordUnit)}${reportConcentricRingHint()}`);\n            }\n            return;\n          }\n\n          if (circleHoverIntent === \"inside\" && hoverCircleStack.length) {\n            const chosen = hoverCircleStack[Math.min(hoverCircleIdx, hoverCircleStack.length - 1)];\n            const rec = {\n              id: `c_${Date.now()}_${nextOrder}`,\n              order: nextOrder++,\n              cx: chosen.cx, cy: chosen.cy, r: chosen.r,\n              color: CIRCLE_PALETTE[pinnedCircles.length % CIRCLE_PALETTE.length],\n              mode: \"auto\",\n              label: chosen.label,\n              pts: null\n            };\n            pinnedCircles.push(rec);\n            annotationsVisible = true;\n            updateDockBadge();\n            syncListCard();\n            scheduleDraw(false);\n            ui.toast(`已吸圆 ${chosen.label} · Ø ${formatDiaVal(chosen.r * 2, coordUnit)}${reportConcentricRingHint()}`);\n            return;\n          }\n\n          // Clicked non-circle board area -> auto-switch to Distance mode & immediately drop start point!\n          const startPt = (snapPad && !useAlt && lastPadSnap)\n            ? { x: lastPadSnap.x, y: lastPadSnap.y, label: lastPadSnap.kind }\n            : { x: cursor.x, y: cursor.y, label: \"起点\" };\n          toolMode = \"dist\";\n          circle3Pts = [];\n          hoverCircleStack = [];\n          hoverCircleAnchor = null;\n          circleHoverIntent = \"none\";\n          lastCircleEdgeSnap = null;\n          draftStartMm = startPt;\n          syncModeButtons();\n          scheduleDraw(false);\n          ui.toast(`已自动切换为测距起点${startPt.label !== \"起点\" ? `（${startPt.label}）` : \"\"}`);\n          return;\n        }\n\n        // Standard Multi-Color 2-Point Distance Mode (with Continuous Pad Snap + Ortho Snap)\n        const activePad = (snapPad && !useAlt) ? lastPadSnap : null;\n        if (!draftStartMm) {\n          const sp = activePad || cursor;\n          draftStartMm = { x: sp.x, y: sp.y, label: activePad ? activePad.kind : \"起点\" };\n          scheduleDraw(false);\n        } else {\n          const snapped = activePad\n            ? { x: activePad.x, y: activePad.y, snap: \"PAD\", padKind: activePad.kind }\n            : snapMeasurePointMm(draftStartMm, cursor, pxPerMm, {\n                autoSnap: snapOrtho,\n                shiftKey: e.shiftKey || shiftDown,\n                altKey: useAlt,\n                rangePx: snapRangePx\n              });\n          const seq = nextSeq++;\n          const colorIdx = seq - 1;\n          const rec = {\n            id: `m_${Date.now()}_${seq}`,\n            seq,\n            order: nextOrder++,\n            colorIdx,\n            start: { x: draftStartMm.x, y: draftStartMm.y },\n            end: snapped\n          };\n          measurements.push(rec);\n          draftStartMm = null;\n          annotationsVisible = true;\n\n          const d = formatCoordData(rec.end, rec.start, coordUnit);\n          const pal = getPaletteByIdx(colorIdx);\n          updateDockBadge();\n          syncListCard();\n          scheduleDraw(false);\n          ui.toast(`已留存 #${seq} (${pal.name})：${d.distStr} ${d.unit}${snapped.padKind ? ` · ${snapped.padKind}` : \"\"} · 右键撤回`);\n        }\n      }\n\n      function onCanvasPointerCancel() {\n        pointerDownPos = null;\n        rightDownPos = null;\n      }\n\n      function onCanvasPointerMove(e) {\n        if (isCurrently3D()) return;\n        if (e.buttons !== 0 && shouldRenderOverlay()) scheduleDraw(true);\n      }\n\n      function onCanvasWheelCapture(e) {\n        if (isCurrently3D()) return;\n        if (pickingActive && toolMode === \"circle\" && circle3Pts.length === 0 && circleHoverIntent === \"inside\" && hoverCircleStack.length >= 2 && !e.ctrlKey) {\n          e.preventDefault();\n          e.stopImmediatePropagation();\n          const step = e.deltaY < 0 ? 1 : -1;\n          const nextIdx = Math.max(0, Math.min(hoverCircleStack.length - 1, hoverCircleIdx + step));\n          if (nextIdx !== hoverCircleIdx) {\n            hoverCircleIdx = nextIdx;\n            scheduleDraw(false);\n          }\n          return;\n        }\n        if (shouldRenderOverlay()) scheduleDraw(true);\n      }\n\n      function onCanvasContextMenu(e) {\n        if (pickingActive && !isCurrently3D() && (circle3Pts.length > 0 || draftStartMm || totalSavedCount() > 0 || (Date.now() - rightClickUndoAt) < 400)) {\n          e.preventDefault();\n        }\n      }\n\n      function attachCanvas(canvas) {\n        if (boundCanvas === canvas) return;\n        detachCanvas();\n        if (!canvas) return;\n        boundCanvas = canvas;\n        canvas.addEventListener(\"pointerdown\", onCanvasPointerDown, true);\n        canvas.addEventListener(\"pointerup\", onCanvasPointerUp, true);\n        canvas.addEventListener(\"pointercancel\", onCanvasPointerCancel, true);\n        canvas.addEventListener(\"pointermove\", onCanvasPointerMove, true);\n        canvas.addEventListener(\"wheel\", onCanvasWheelCapture, { capture: true, passive: false });\n        canvas.addEventListener(\"contextmenu\", onCanvasContextMenu, true);\n\n        if (typeof ResizeObserver === \"function\") {\n          resizeObserver = new ResizeObserver(() => {\n            if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);\n          });\n          resizeObserver.observe(canvas);\n        }\n        if (pickingActive && !isCurrently3D()) canvas.style.cursor = \"crosshair\";\n      }\n\n      function detachCanvas() {\n        if (!boundCanvas) return;\n        boundCanvas.removeEventListener(\"pointerdown\", onCanvasPointerDown, true);\n        boundCanvas.removeEventListener(\"pointerup\", onCanvasPointerUp, true);\n        boundCanvas.removeEventListener(\"pointercancel\", onCanvasPointerCancel, true);\n        boundCanvas.removeEventListener(\"pointermove\", onCanvasPointerMove, true);\n        boundCanvas.removeEventListener(\"wheel\", onCanvasWheelCapture, true);\n        boundCanvas.removeEventListener(\"contextmenu\", onCanvasContextMenu, true);\n        if (boundCanvas.style.cursor === \"crosshair\") boundCanvas.style.cursor = \"\";\n        boundCanvas = null;\n        if (resizeObserver) {\n          resizeObserver.disconnect();\n          resizeObserver = null;\n        }\n      }\n\n      function onKeyDown(e) {\n        if (!pickingActive || isCurrently3D()) return;\n        if (e.key === \"Shift\" && !shiftDown) {\n          shiftDown = true;\n          if (draftStartMm) scheduleDraw(false);\n        }\n        if (e.key === \"Alt\" && !altDown) {\n          altDown = true;\n          scheduleDraw(false);\n        }\n        if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === \"d\" || e.key === \"D\")) {\n          const tag = (document.activeElement && document.activeElement.tagName) || \"\";\n          if (tag !== \"INPUT\" && tag !== \"TEXTAREA\" && tag !== \"SELECT\") {\n            e.preventDefault();\n            e.stopPropagation();\n            setToolMode(toolMode === \"dist\" ? \"circle\" : \"dist\");\n            return;\n          }\n        }\n        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === \"z\") {\n          if (circle3Pts.length > 0 || draftStartMm || totalSavedCount() > 0) {\n            e.preventDefault();\n            e.stopPropagation();\n            undoLast();\n          }\n        }\n        if (e.key === \"Escape\") {\n          e.preventDefault();\n          e.stopPropagation();\n          if (snapMenu.classList.contains(\"open\")) {\n            snapMenu.classList.remove(\"open\");\n            return;\n          }\n          if (circle3Pts.length > 0) {\n            circle3Pts = [];\n            scheduleDraw(false);\n            ui.toast(\"已取消当前 3 点取点（再按 Esc 结束取点）\");\n          } else if (draftStartMm) {\n            draftStartMm = null;\n            scheduleDraw(false);\n            ui.toast(\"已取消当前未完成起点（再按 Esc 结束取点）\");\n          } else {\n            deactivatePicking({ clearAll: false });\n          }\n        }\n      }\n\n      function onKeyUp(e) {\n        if (e.key === \"Shift\" && shiftDown) {\n          shiftDown = false;\n          if (pickingActive && !isCurrently3D() && draftStartMm) scheduleDraw(false);\n        }\n        if (e.key === \"Alt\" && altDown) {\n          altDown = false;\n          if (pickingActive && !isCurrently3D()) scheduleDraw(false);\n        }\n      }\n\n      function onWindowBlur() {\n        pointerDownPos = null;\n        rightDownPos = null;\n        shiftDown = false;\n        altDown = false;\n      }\n\n      function onWindowResize() {\n        if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);\n      }\n\n      window.addEventListener(\"keydown\", onKeyDown, true);\n      window.addEventListener(\"keyup\", onKeyUp);\n      window.addEventListener(\"blur\", onWindowBlur);\n      window.addEventListener(\"resize\", onWindowResize);\n\n      syncModeButtons();\n      attachCanvas(bridge.getCanvas());\n      const offCanvas = bus.on(\"engine:canvasChanged\", (c) => attachCanvas(c));\n      const offMouse = bus.on(\"engine:mouseMoved\", () => {\n        if (pickingActive && !isCurrently3D()) scheduleDraw(false);\n      });\n      const offCam = bus.on(\"engine:cameraUpdate\", () => {\n        if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);\n      });\n      const offWeb = bus.on(\"data:web\", () => {\n        circleIndexCache = { textRef: null, data: null };\n        padIndexCache = { textRef: null, data: null };\n      });\n      const offMode = bus.on(\"camera:mode\", (ev) => {\n        if (ev && ev.is2D === false) enter3DSuspend({ silent: false });\n        else if (ev && ev.is2D === true) onReturnTo2D();\n      });\n      const offSide = bus.on(\"camera:side\", () => {\n        if (!isCurrently3D() && shouldRenderOverlay()) {\n          cachedCamBBox = null;\n          scheduleDraw(true);\n        }\n      });\n\n      return {\n        isActive: () => pickingActive,\n        activate: () => activatePicking(),\n        deactivate: (opts) => deactivatePicking(opts),\n        toggle: () => (pickingActive ? deactivatePicking({ clearAll: false }) : activatePicking()),\n        clearAll: () => clearAllMeasurements(),\n        getMeasurements: () => measurements.slice(),\n        getCircles: () => pinnedCircles.slice(),\n        destroy() {\n          clearModeSettleTimers();\n          if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }\n          if (bboxRaf) { cancelAnimationFrame(bboxRaf); bboxRaf = 0; }\n          deactivatePicking({ clearAll: true, silent: true });\n          detachCanvas();\n          offCanvas();\n          offMouse();\n          offCam();\n          offWeb();\n          offMode();\n          offSide();\n          document.removeEventListener(\"pointerdown\", onDocPointerDown, true);\n          window.removeEventListener(\"keydown\", onKeyDown, true);\n          window.removeEventListener(\"keyup\", onKeyUp);\n          window.removeEventListener(\"blur\", onWindowBlur);\n          window.removeEventListener(\"resize\", onWindowResize);\n          svgEl.remove();\n          hudEl.remove();\n          listCardEl.remove();\n        }\n      };\n    }\n  };\n\n  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === \"function\") {\n    global.DFMPlatform.definePlugin(measureModuleDef);\n  } else if (global.DFMPlatform && typeof global.DFMPlatform.registerModule === \"function\") {\n    global.DFMPlatform.registerModule(measureModuleDef);\n  } else {\n    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];\n    global.__DFM_PENDING_MODULES__.push(measureModuleDef);\n  }\n})(window);\n", "hide-tht": "/**\n * SMT DFM Platform Module: Hide THT / Through-Hole Components Only (v1.0.0 · SDK v1)\n * - One-click hides ONLY THT / Wave / Manual / DIP plug-in components while keeping SMT visible\n * - Works on JLC ERP (React Context / loadData / engine RPC) and local render_preview.html\n * - Zero Emoji, pure hand-drawn SVG icon, custom Amber Stripes 3D Trophy Pedestal\n */\n(function (global) {\n  \"use strict\";\n\n  const pluginSpec = {\n    apiVersion: 1,\n    id: \"hide-tht\",\n    name: \"仅隐藏插件\",\n    shortName: \"藏插件\",\n    version: \"1.0.0\",\n    category: \"视图过滤\",\n    author: \"SMT DFM Team\",\n    shortcut: \"H\",\n    defaultEnabled: true,\n    description: \"一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，保留全部 SMT 贴片器件可见，方便专注检查贴片布局与极性。\",\n    highlights: [\n      \"精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示\",\n      \"支持快捷键 H 一键快速切换，悬浮条角标实时显示已隐藏插件数量\",\n      \"兼容 3D 与 2D 视图，停用或卸载插件时自动恢复全部被隐藏的插件\"\n    ],\n    usage: [\n      \"1. 点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件\",\n      \"2. 再次点击或按 H，立即恢复全部插件显示\"\n    ],\n    tags: [\"仅隐藏插件\", \"THT\", \"SMT专注\", \"快捷键 H\"],\n    // Hand-drawn SVG: Through-hole component with diagonal hide slash (ZERO Emoji!)\n    icon: `<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"4\" width=\"12\" height=\"9\" rx=\"2\"></rect><line x1=\"9\" y1=\"13\" x2=\"9\" y2=\"20\"></line><line x1=\"15\" y1=\"13\" x2=\"15\" y2=\"20\"></line><line x1=\"3\" y1=\"3\" x2=\"21\" y2=\"21\"></line></svg>`,\n\n    // Custom 3D Trophy Showcase Pedestal (Amber Industrial Stripes!)\n    pedestal: {\n      preset: \"gallery-white\",\n      depth: 48,\n      thickness: 38,\n      plaqueText: \"THT FILTER\",\n      pattern: \"stripes\"\n    },\n\n    mount(ctx) {\n      let hidingPlugins = false;\n      let hiddenIds = [];\n\n      function getLocalCheckbox() {\n        const el = document.getElementById(\"chk-hide-plugin\");\n        return el && el.type === \"checkbox\" ? el : null;\n      }\n\n      async function applyHide(hide) {\n        // 1. Local render_preview.html native sync path\n        const localChk = getLocalCheckbox();\n        if (localChk) {\n          hidingPlugins = Boolean(hide);\n          if (localChk.checked !== hidingPlugins) {\n            localChk.checked = hidingPlugins;\n            if (typeof localChk.onchange === \"function\") {\n              await localChk.onchange();\n            } else {\n              localChk.dispatchEvent(new Event(\"change\", { bubbles: true }));\n            }\n          }\n          ctx.ui.setButtonActive(hidingPlugins);\n          return;\n        }\n\n        // 2. JLC ERP 3D/2D Engine path (via SDK bridge.getComponents + setModelsVisible)\n        if (hide) {\n          const comps = ctx.bridge.getComponents();\n          const pluginIds = comps\n            .filter((c) => c && c.isPlugin && c.uniqueId)\n            .map((c) => c.uniqueId);\n\n          if (pluginIds.length === 0) {\n            ctx.ui.toast(\n              comps.length === 0\n                ? \"暂未检测到器件清单，请等待 ERP 3D 模型加载完成后重试\"\n                : \"当前板子未检测到 THT / 插装插件器件（均为 SMT 贴片）\"\n            );\n            hidingPlugins = false;\n            ctx.ui.setButtonActive(false);\n            ctx.ui.setButtonBadge(0);\n            return;\n          }\n\n          await ctx.bridge.setModelsVisible(pluginIds, false);\n          hiddenIds = pluginIds;\n          hidingPlugins = true;\n          ctx.ui.setButtonActive(true);\n          ctx.ui.setButtonBadge(pluginIds.length);\n          ctx.ui.toast(`已仅隐藏 ${pluginIds.length} 个插件器件（保留 SMT 贴片显示）`);\n        } else {\n          const toRestore = hiddenIds.slice();\n          if (toRestore.length === 0) {\n            const comps = ctx.bridge.getComponents();\n            for (const c of comps) {\n              if (c && c.isPlugin && c.uniqueId) toRestore.push(c.uniqueId);\n            }\n          }\n          if (toRestore.length > 0) {\n            await ctx.bridge.setModelsVisible(toRestore, true);\n          }\n          hiddenIds = [];\n          hidingPlugins = false;\n          ctx.ui.setButtonActive(false);\n          ctx.ui.setButtonBadge(0);\n          ctx.ui.toast(toRestore.length > 0 ? `已恢复显示 ${toRestore.length} 个插件器件` : \"已恢复全部器件显示\");\n        }\n      }\n\n      // If ERP reloads board data while hide-tht is active, re-apply automatically\n      ctx.on(\"data:web\", () => {\n        if (hidingPlugins) {\n          setTimeout(() => applyHide(true), 600);\n        }\n      });\n\n      // Cleanup: restore hidden THT components if plugin is disabled or uninstalled\n      ctx.onDispose(() => {\n        if (hidingPlugins && hiddenIds.length > 0) {\n          ctx.bridge.setModelsVisible(hiddenIds, true).catch(() => {});\n        }\n        hidingPlugins = false;\n        hiddenIds = [];\n      });\n\n      return {\n        isActive: () => hidingPlugins,\n        activate: () => applyHide(true),\n        deactivate: () => applyHide(false),\n        toggle: () => applyHide(!hidingPlugins)\n      };\n    }\n  };\n\n  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === \"function\") {\n    global.DFMPlatform.definePlugin(pluginSpec);\n  } else {\n    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];\n    global.__DFM_PENDING_MODULES__.push(pluginSpec);\n  }\n})(window);\n", "bom-lcsc": "/**\n * SMT DFM Platform Module: BOM LCSC C-Code Click-to-Copy & Double-Click-to-Open (v1.0.0 · SDK v1)\n * - Single-click any C-code (e.g. C1525, C2906291) in the BOM table -> copies to clipboard\n * - Double-click any C-code -> opens the corresponding LCSC Mall product page in a new tab\n * - 100% React virtual-scroll safe: never mutates child text nodes inside ERP table cells!\n * - Zero Emoji, hand-drawn SVG icon, custom Emerald Circuit 3D Trophy Pedestal\n */\n(function (global) {\n  \"use strict\";\n\n  const LCSC_RE = /^C\\d{2,}$/i;\n\n  async function copyTextReliable(text) {\n    try {\n      if (navigator.clipboard && typeof navigator.clipboard.writeText === \"function\") {\n        await navigator.clipboard.writeText(text);\n        return true;\n      }\n    } catch {}\n    try {\n      const ta = document.createElement(\"textarea\");\n      ta.value = text;\n      ta.style.cssText = \"position:fixed;left:-9999px;top:-9999px;opacity:0;\";\n      document.body.appendChild(ta);\n      ta.focus();\n      ta.select();\n      const ok = document.execCommand(\"copy\");\n      ta.remove();\n      return ok;\n    } catch {\n      return false;\n    }\n  }\n\n  function extractCodeFromCell(el) {\n    if (!el || !el.textContent) return \"\";\n    if (el.closest && (el.closest(\"#dfm-platform-root\") || el.closest(\".lcsc-code-chip\"))) return \"\";\n    const txt = el.textContent.trim();\n    if (!LCSC_RE.test(txt)) return \"\";\n    const norm = txt.toUpperCase();\n    return norm === \"C00000\" ? \"\" : norm;\n  }\n\n  const pluginSpec = {\n    apiVersion: 1,\n    id: \"bom-lcsc\",\n    name: \"BOM C编号快查\",\n    shortName: \"C编号\",\n    version: \"1.0.0\",\n    category: \"BOM 效率\",\n    author: \"SMT DFM Team\",\n    shortcut: \"\",\n    defaultEnabled: true,\n    description: \"自动识别 BOM 表中的立创商城 C 编号：单击静默复制编号到剪贴板，双击直接跳转立创商城对应器件详情页。\",\n    highlights: [\n      \"BOM 表格内任意 C 编号单击即复制，带绿色反馈与提示，不误跳网页\",\n      \"双击 C 编号直达立创商城对应器件页（so.szlcsc.com）\",\n      \"零侵入兼容 ERP 虚拟滚动表格，不破坏 React 节点与原表排版\"\n    ],\n    usage: [\n      \"1. 安装启用后自动生效（点击悬浮条图标可临时开关增强模式）\",\n      \"2. 在 BOM 表格中单击 C 编号复制，双击打开立创商城器件页\"\n    ],\n    tags: [\"BOM\", \"C编号\", \"单击复制\", \"立创商城\"],\n    // Hand-drawn SVG: Chip / Barcode + External Link (ZERO Emoji!)\n    icon: `<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\"></rect><path d=\"M10.5 9.5a2.5 2.5 0 1 0 0 5\"></path><path d=\"M15 9l6-6\"></path><polyline points=\"16 3 21 3 21 8\"></polyline></svg>`,\n\n    // Custom 3D Trophy Showcase Pedestal (Emerald PCB Circuit!)\n    pedestal: {\n      preset: \"gallery-white\",\n      depth: 46,\n      thickness: 38,\n      plaqueText: \"LCSC BOM\",\n      pattern: \"circuit\"\n    },\n\n    mount(ctx) {\n      let enabled = ctx.storage.get(\"active\", true) !== false;\n      let clickTimer = 0;\n      let scanTimer = 0;\n\n      function clearDecorations() {\n        for (const el of document.querySelectorAll(\".dfmp-lcsc-cell\")) {\n          el.classList.remove(\"dfmp-lcsc-cell\", \"dfmp-lcsc-copied\");\n          el.removeAttribute(\"data-dfmp-lcsc\");\n        }\n      }\n\n      function scanBomCells() {\n        if (!enabled) return;\n        const cells = document.querySelectorAll(\n          '[class*=\"dfm_table_body_td\"], table td, [role=\"gridcell\"]'\n        );\n        for (const cell of cells) {\n          // Only decorate leaf/simple cells without nested inputs/selects to keep React DOM 100% safe\n          if (cell.querySelector(\"input, select, button, .lcsc-code-chip\")) continue;\n          const code = extractCodeFromCell(cell);\n          if (code) {\n            if (cell.getAttribute(\"data-dfmp-lcsc\") !== code) {\n              cell.setAttribute(\"data-dfmp-lcsc\", code);\n              cell.classList.add(\"dfmp-lcsc-cell\");\n              cell.title = `单击复制 ${code} · 双击跳转立创商城器件页`;\n            }\n          } else if (cell.classList.contains(\"dfmp-lcsc-cell\")) {\n            cell.classList.remove(\"dfmp-lcsc-cell\", \"dfmp-lcsc-copied\");\n            cell.removeAttribute(\"data-dfmp-lcsc\");\n          }\n        }\n      }\n\n      function scheduleScan() {\n        if (!enabled || scanTimer) return;\n        scanTimer = setTimeout(() => {\n          scanTimer = 0;\n          scanBomCells();\n        }, 160);\n      }\n\n      function resolveTargetCell(target) {\n        if (!target || typeof target.closest !== \"function\") return null;\n        if (target.closest(\"#dfm-platform-root\") || target.closest(\".lcsc-code-chip\")) return null;\n        const decorated = target.closest(\".dfmp-lcsc-cell[data-dfmp-lcsc]\");\n        if (decorated) {\n          const code = extractCodeFromCell(decorated);\n          return code ? { el: decorated, code } : null;\n        }\n        const td = target.closest('[class*=\"dfm_table_body_td\"], td, [role=\"gridcell\"]');\n        if (td && !td.querySelector(\"input, select, button, .lcsc-code-chip\")) {\n          const code = extractCodeFromCell(td);\n          if (code) return { el: td, code };\n        }\n        return null;\n      }\n\n      function onDocClick(e) {\n        if (!enabled || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;\n        const hit = resolveTargetCell(e.target);\n        if (!hit) return;\n        e.stopPropagation();\n        clearTimeout(clickTimer);\n        clickTimer = setTimeout(() => {\n          clickTimer = 0;\n          hit.el.classList.add(\"dfmp-lcsc-copied\");\n          ctx.ui.toast(`已复制 ${hit.code}（双击跳转立创商城）`, 2200);\n          copyTextReliable(hit.code).catch(() => {});\n          setTimeout(() => hit.el.classList.remove(\"dfmp-lcsc-copied\"), 950);\n        }, 220);\n      }\n\n      function onDocDblClick(e) {\n        if (!enabled) return;\n        const hit = resolveTargetCell(e.target);\n        if (!hit) return;\n        e.stopPropagation();\n        e.preventDefault();\n        clearTimeout(clickTimer);\n        clickTimer = 0;\n        const url = `https://so.szlcsc.com/global.html?k=${encodeURIComponent(hit.code)}`;\n        window.open(url, \"_blank\", \"noopener,noreferrer\");\n        ctx.ui.toast(`正在立创商城打开 ${hit.code}`, 2200);\n      }\n\n      document.addEventListener(\"click\", onDocClick, true);\n      document.addEventListener(\"dblclick\", onDocDblClick, true);\n\n      const mo = new MutationObserver(() => scheduleScan());\n      if (document.body) {\n        mo.observe(document.body, { childList: true, subtree: true });\n      }\n\n      ctx.onDispose(() => {\n        clearTimeout(clickTimer);\n        clearTimeout(scanTimer);\n        document.removeEventListener(\"click\", onDocClick, true);\n        document.removeEventListener(\"dblclick\", onDocDblClick, true);\n        mo.disconnect();\n        clearDecorations();\n      });\n\n      function setEnabledState(next) {\n        enabled = Boolean(next);\n        ctx.storage.set(\"active\", enabled);\n        ctx.ui.setButtonActive(enabled);\n        if (enabled) {\n          scanBomCells();\n          ctx.ui.toast(\"已开启 BOM C编号快捷复制/跳转（单击复制 · 双击跳立创商城）\");\n        } else {\n          clearDecorations();\n          ctx.ui.toast(\"已暂停 BOM C编号快捷增强\");\n        }\n      }\n\n      ctx.ui.setButtonActive(enabled);\n      if (enabled) scheduleScan();\n\n      return {\n        isActive: () => enabled,\n        activate: () => setEnabledState(true),\n        deactivate: () => setEnabledState(false),\n        toggle: () => setEnabledState(!enabled)\n      };\n    }\n  };\n\n  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === \"function\") {\n    global.DFMPlatform.definePlugin(pluginSpec);\n  } else {\n    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];\n    global.__DFM_PENDING_MODULES__.push(pluginSpec);\n  }\n})(window);\n", "erp-date-guard": "/**\n * SMT DFM Platform Module: 更好的ERP (Better ERP · v2.2.0 · SDK v1)\n * 1. Date-Range Auto-Guard & Native Left-Sidebar Quick Shifter:\n *    - Auto-aligns date-range search fields (确认时间 / 交期) whenever span > 3 months\n *    - Embeds shortcuts natively into the LEFT sidebar of Element UI's date-picker popup on click (zero hover clutter)\n *    - One-click \"清除起止时间\" clears both start & end together\n * 2. Order Detail Page 3-Layer UI Redesign (Zero Vue DOM Breakage, Zero Network Requests):\n *    - Layer 1 [功能区]: Order hero bar + all native order action buttons (live click-proxied) + PCB/钢网/跨页快捷超链接 (auto-detects page tabs + customizable URL templates)\n *    - Layer 2 [订单详情区]: Highlighted 订单备注/个性化需求 + clean structured core engineering & production spec grid\n *    - Layer 3 [次要数据区]: Default-collapsed secondary info (联系人/电话/流水线进板/返单/X-ray 等) with live sync\n * - Zero Emoji, pure hand-drawn SVG icons, self-contained CSS + --dfmp-* theme compatibility\n */\n(function (global) {\n  \"use strict\";\n\n  const MS_PER_DAY = 86400000;\n\n  // Hand-drawn inline SVG icons (zero Emoji policy!)\n  const B_ICONS = {\n    main: `<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2.5\"></rect><line x1=\"3\" y1=\"9.5\" x2=\"21\" y2=\"9.5\"></line><line x1=\"9\" y1=\"9.5\" x2=\"9\" y2=\"20\"></line><polyline points=\"12.5 14.5 14.3 16.3 17.8 12.8\"></polyline></svg>`,\n    prev: `<svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"15 18 9 12 15 6\"></polyline></svg>`,\n    next: `<svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"9 18 15 12 9 6\"></polyline></svg>`,\n    clear: `<svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"18\" y1=\"6\" x2=\"6\" y2=\"18\"></line><line x1=\"6\" y1=\"6\" x2=\"18\" y2=\"18\"></line></svg>`,\n    bolt: `<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"13 2 3 14 12 14 11 22 21 10 12 10 13 2\"></polygon></svg>`,\n    doc: `<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"></path><polyline points=\"14 2 14 8 20 8\"></polyline><line x1=\"16\" y1=\"13\" x2=\"8\" y2=\"13\"></line><line x1=\"16\" y1=\"17\" x2=\"8\" y2=\"17\"></line></svg>`,\n    layers: `<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"12 2 2 7 12 12 22 7 12 2\"></polygon><polyline points=\"2 17 12 22 22 17\"></polyline><polyline points=\"2 12 12 17 22 12\"></polyline></svg>`,\n    link: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"></path><polyline points=\"15 3 21 3 21 9\"></polyline><line x1=\"10\" y1=\"14\" x2=\"21\" y2=\"3\"></line></svg>`,\n    chevDown: `<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"6 9 12 15 18 9\"></polyline></svg>`,\n    copy: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"></rect><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"></path></svg>`,\n    settings: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3\"></circle><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"></path></svg>`,\n    pcb: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"></rect><circle cx=\"8.5\" cy=\"8.5\" r=\"1.5\"></circle><circle cx=\"15.5\" cy=\"15.5\" r=\"1.5\"></circle><path d=\"M10 8.5h4.5a1 1 0 0 1 1 1V14\"></path></svg>`,\n    stencil: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"></rect><rect x=\"7\" y=\"8\" width=\"4\" height=\"3\" rx=\"0.5\"></rect><rect x=\"13\" y=\"8\" width=\"4\" height=\"3\" rx=\"0.5\"></rect><rect x=\"7\" y=\"13\" width=\"4\" height=\"3\" rx=\"0.5\"></rect><rect x=\"13\" y=\"13\" width=\"4\" height=\"3\" rx=\"0.5\"></rect></svg>`,\n    table: `<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"></rect><line x1=\"3\" y1=\"10\" x2=\"21\" y2=\"10\"></line><line x1=\"3\" y1=\"15\" x2=\"21\" y2=\"15\"></line><line x1=\"9\" y1=\"4\" x2=\"9\" y2=\"20\"></line></svg>`,\n    alert: `<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z\"></path><line x1=\"12\" y1=\"9\" x2=\"12\" y2=\"13\"></line><circle cx=\"12\" cy=\"17\" r=\"0.8\" fill=\"currentColor\"></circle></svg>`\n  };\n\n  // Default cross-module quick links (supports {smtOrder}, {pcbOrder}, {customerCode}; editable in UI without hardcoding guessing!)\n  const DEFAULT_QUICK_LINKS = [\n    { id: \"pcb\", label: \"PCB 订单\", icon: \"pcb\", matchTab: /PCB|板厂|工程资料|拼版/i, url: \"https://mh.jlcerp.com/#/sub-app?page=https%3A%2F%2Fnw.jlcerp.com%2Fpcb%2Findex.html%23%2Forder%3ForderCode%3D{pcbOrder}\" },\n    { id: \"stencil\", label: \"钢网管理\", icon: \"stencil\", matchTab: /钢网|开孔|治具/i, url: \"https://mh.jlcerp.com/#/sub-app?page=https%3A%2F%2Fnw.jlcerp.com%2Fengineering%2Fsmt%2Findex.html%23%2FsmtEngineering%2Fstencil%3FsmtOrderCode%3D{smtOrder}\" },\n    { id: \"dfm3d\", label: \"3D DFM 预览\", icon: \"layers\", matchTab: /DFM|3D/i, url: \"https://nw.jlcerp.com/dfm/index.html?smtOrderCode={smtOrder}\" },\n    { id: \"submit\", label: \"提交工厂列表\", icon: \"link\", matchTab: /提交工厂/i, url: \"https://mh.jlcerp.com/#/sub-app?page=https%3A%2F%2Fnw.jlcerp.com%2Fengineering%2Fsmt%2Findex.html%23%2FsmtEngineering%2FsubmitToFactory\" }\n  ];\n\n  // Field classification rules for the 3-layer Order Detail redesign\n  // Layer 1 (功能区): Action-heavy rows whose buttons are promoted to the top Action Hub\n  const ACTION_ONLY_LABELS = new Set([\n    \"BOM清单\", \"DFM结果\", \"个性化服务详情\", \"交期变更原因\",\n    \"坐标文件\", \"SMT病历单\", \"QC记录\", \"PCB拼版方式\", \"PCB工程文件\"\n  ]);\n\n  // Layer 2 (订单详情区): Core engineering / production specs engineers read on every order\n  const PRIMARY_DETAIL_ORDER = [\n    \"贴片数量\", \"工艺路径\", \"贴片层(SMT)\", \"装配位置\", \"插件层(THT)\", \"手焊层\",\n    \"SMT主要焊料\", \"是否开治具\", \"板子尺寸\", \"板材类型\", \"板子层数\", \"板子厚度\",\n    \"焊盘喷镀\", \"坐标拼版方式\", \"元器件总数\", \"元器件焊点\", \"交期修改\",\n    \"生产确认状态\", \"客户编号\", \"PCB订单编号\"\n  ];\n  const PRIMARY_DETAIL_SET = new Set(PRIMARY_DETAIL_ORDER);\n\n  // Highlighted notice rows inside Layer 2\n  const NOTICE_LABELS = new Set([\"个性化需求\", \"订单备注\"]);\n\n  // Layer 3 (次要数据区): Default-collapsed low-frequency fields\n  const SECONDARY_DETAIL_ORDER = [\n    \"订单联系人\", \"订单联系电话\", \"技术联系人\", \"技术联系电话\",\n    \"贴片流水线进板尺寸\", \"是否为返单\", \"是否有X-ray\"\n  ];\n\n  function esc(str) {\n    return String(str == null ? \"\" : str)\n      .replace(/&/g, \"&amp;\")\n      .replace(/</g, \"&lt;\")\n      .replace(/>/g, \"&gt;\")\n      .replace(/\"/g, \"&quot;\");\n  }\n\n  function normLabel(raw) {\n    return String(raw || \"\").replace(/[\\r\\n\\t]+/g, \"\").replace(/\\s+/g, \"\").replace(/[:：]+$/g, \"\").trim();\n  }\n\n  function pad2(n) {\n    return n < 10 ? \"0\" + n : String(n);\n  }\n\n  function startOfDay(d) {\n    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);\n  }\n\n  async function copyTextReliable(text) {\n    try {\n      if (navigator.clipboard && typeof navigator.clipboard.writeText === \"function\") {\n        await navigator.clipboard.writeText(text);\n        return true;\n      }\n    } catch {}\n    try {\n      const ta = document.createElement(\"textarea\");\n      ta.value = text;\n      ta.style.cssText = \"position:fixed;left:-9999px;top:-9999px;opacity:0;\";\n      document.body.appendChild(ta);\n      ta.focus();\n      ta.select();\n      const ok = document.execCommand(\"copy\");\n      ta.remove();\n      return ok;\n    } catch {\n      return false;\n    }\n  }\n\n  function parseDateText(raw) {\n    const s = String(raw || \"\").trim();\n    if (!s) return null;\n    const m = s.match(/^(\\d{4})([-/])(\\d{1,2})\\2(\\d{1,2})(?:\\s+(\\d{1,2}):(\\d{1,2})(?::(\\d{1,2}))?)?$/);\n    if (!m) return null;\n    const y = parseInt(m[1], 10);\n    const mo = parseInt(m[3], 10);\n    const da = parseInt(m[4], 10);\n    if (y < 2000 || y > 2100 || mo < 1 || mo > 12 || da < 1 || da > 31) return null;\n    const hh = m[5] !== undefined ? parseInt(m[5], 10) : 0;\n    const mm = m[6] !== undefined ? parseInt(m[6], 10) : 0;\n    const ss = m[7] !== undefined ? parseInt(m[7], 10) : 0;\n    const dt = new Date(y, mo - 1, da, hh, mm, ss, 0);\n    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== da) return null;\n    return {\n      date: dt,\n      sep: m[2],\n      hasTime: m[5] !== undefined,\n      hasSeconds: m[7] !== undefined,\n      timeSuffix: m[5] !== undefined\n        ? (m[7] !== undefined ? `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}` : `${pad2(hh)}:${pad2(mm)}`)\n        : \"\"\n    };\n  }\n\n  function formatDateLike(date, templateMeta, isEnd) {\n    const sep = (templateMeta && templateMeta.sep) || \"-\";\n    const base = `${date.getFullYear()}${sep}${pad2(date.getMonth() + 1)}${sep}${pad2(date.getDate())}`;\n    if (templateMeta && templateMeta.hasTime) {\n      const defTime = isEnd ? (templateMeta.hasSeconds ? \"23:59:59\" : \"23:59\") : (templateMeta.hasSeconds ? \"00:00:00\" : \"00:00\");\n      return `${base} ${templateMeta.timeSuffix || defTime}`;\n    }\n    return base;\n  }\n\n  function addDays(date, deltaDays) {\n    const d = new Date(date.getTime());\n    d.setDate(d.getDate() + deltaDays);\n    return d;\n  }\n\n  function addCalendarMonthsSafe(date, deltaMonths) {\n    const origDay = date.getDate();\n    const target = new Date(date.getFullYear(), date.getMonth() + deltaMonths, 1, date.getHours(), date.getMinutes(), date.getSeconds(), 0);\n    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();\n    target.setDate(Math.min(origDay, lastDay));\n    return target;\n  }\n\n  function diffDaysCalendar(startDate, endDate) {\n    return Math.round((startOfDay(endDate).getTime() - startOfDay(startDate).getTime()) / MS_PER_DAY);\n  }\n\n  function exceedsMaxSpan(startDate, endDate, spanMode) {\n    if (spanMode === \"3months\") {\n      const limit = addCalendarMonthsSafe(startOfDay(startDate), 3);\n      return startOfDay(endDate).getTime() > limit.getTime();\n    }\n    const limitDays = spanMode === \"90d\" ? 90 : 89;\n    return diffDaysCalendar(startDate, endDate) > limitDays;\n  }\n\n  function computeAlignedEnd(startDate, spanMode, allowFuture) {\n    let target;\n    if (spanMode === \"3months\") {\n      target = addDays(addCalendarMonthsSafe(startOfDay(startDate), 3), -1);\n    } else {\n      const limitDays = spanMode === \"90d\" ? 90 : 89;\n      target = addDays(startOfDay(startDate), limitDays);\n    }\n    const today = startOfDay(new Date());\n    if (!allowFuture && startOfDay(startDate).getTime() <= today.getTime() && target.getTime() > today.getTime()) {\n      target = today;\n    }\n    return target;\n  }\n\n  function computeAlignedStart(endDate, spanMode) {\n    if (spanMode === \"3months\") {\n      return addDays(addCalendarMonthsSafe(startOfDay(endDate), -3), 1);\n    }\n    const limitDays = spanMode === \"90d\" ? 90 : 89;\n    return addDays(startOfDay(endDate), -limitDays);\n  }\n\n  function setNativeInputValue(inp, val) {\n    if (!inp) return;\n    try {\n      const proto = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, \"value\");\n      if (proto && typeof proto.set === \"function\") proto.set.call(inp, val);\n      else inp.value = val;\n    } catch {\n      inp.value = val;\n    }\n    inp.dispatchEvent(new Event(\"input\", { bubbles: true }));\n    inp.dispatchEvent(new Event(\"change\", { bubbles: true }));\n  }\n\n  function adaptFrameworkDateVal(sampleVal, dateObj, formattedStr) {\n    if (sampleVal instanceof Date) return new Date(dateObj.getTime());\n    if (sampleVal && typeof sampleVal === \"object\") {\n      if (typeof sampleVal.clone === \"function\" && (sampleVal._isAMomentObject || sampleVal.$d instanceof Date)) {\n        try {\n          if (typeof sampleVal.year === \"function\" && typeof sampleVal.month === \"function\" && typeof sampleVal.date === \"function\") {\n            return sampleVal.clone().year(dateObj.getFullYear()).month(dateObj.getMonth()).date(dateObj.getDate());\n          }\n        } catch {}\n      }\n    }\n    return formattedStr;\n  }\n\n  function findVue2DatePickerVm(el) {\n    let cur = el;\n    for (let depth = 0; cur && depth < 7; depth++, cur = cur.parentElement) {\n      const vm = cur.__vue__;\n      if (!vm) continue;\n      const name = String((vm.$options && (vm.$options.name || vm.$options._componentTag)) || \"\");\n      if (/date|picker|range/i.test(name) || typeof vm.emitInput === \"function\" || Array.isArray(vm.value)) {\n        return vm;\n      }\n    }\n    return null;\n  }\n\n  function findVue3DatePickerComp(el) {\n    let cur = el;\n    for (let depth = 0; cur && depth < 7; depth++, cur = cur.parentElement) {\n      const comp = cur.__vueParentComponent;\n      if (!comp) continue;\n      const name = String((comp.type && (comp.type.name || comp.type.__name)) || \"\");\n      if (/date|picker|range/i.test(name) && typeof comp.emit === \"function\") {\n        return comp;\n      }\n    }\n    return null;\n  }\n\n  function isElementVisible(el) {\n    if (!el || !document.contains(el)) return false;\n    const rect = el.getBoundingClientRect();\n    if (rect.width < 20 || rect.height < 14) return false;\n    const st = getComputedStyle(el);\n    return st.display !== \"none\" && st.visibility !== \"hidden\" && Number(st.opacity) !== 0;\n  }\n\n  function readFieldLabel(container) {\n    const formItem = container.closest\n      ? container.closest(\".el-form-item, .ant-form-item, [class*='form-item'], [class*='search-item']\")\n      : null;\n    if (formItem) {\n      const lbl = formItem.querySelector(\".el-form-item__label, .ant-form-item-label, label\");\n      if (lbl && lbl.textContent) {\n        const clean = lbl.textContent.replace(/[:：\\s*]+$/g, \"\").replace(/^\\*+/, \"\").trim();\n        if (clean) return clean;\n      }\n    }\n    const prev = container.previousElementSibling;\n    if (prev && prev.textContent) {\n      const clean = prev.textContent.replace(/[:：\\s*]+$/g, \"\").trim();\n      if (clean && clean.length <= 14) return clean;\n    }\n    const inp0 = container.querySelector(\"input\");\n    if (inp0 && inp0.placeholder) return inp0.placeholder.trim().slice(0, 12);\n    return \"日期范围\";\n  }\n\n  function looksLikeDateInput(inp) {\n    if (!inp || inp.tagName !== \"INPUT\") return false;\n    const t = (inp.type || \"text\").toLowerCase();\n    if (t === \"date\" || t === \"datetime-local\") return true;\n    if (t !== \"text\" && t !== \"search\") return false;\n    if (parseDateText(inp.value)) return true;\n    const ph = String(inp.placeholder || \"\");\n    const cls = String(inp.className || \"\");\n    return /开始|结束|日期|时间|交期|date|time|yyyy/i.test(ph) || /date|range|picker/i.test(cls);\n  }\n\n  function findPrimarySearchButton(nearEl) {\n    const scope = (nearEl && nearEl.closest && nearEl.closest(\"form, .el-form, .ant-form, [class*='search'], [class*='filter'], [class*='query']\")) || document;\n    const btns = Array.from(scope.querySelectorAll(\"button, .el-button, .ant-btn\"));\n    const matchText = (b) => {\n      const txt = (b.textContent || \"\").replace(/\\s+/g, \"\").trim();\n      return /^(查询|搜索|检索)$/.test(txt);\n    };\n    const exact = btns.find((b) => isElementVisible(b) && !b.disabled && matchText(b));\n    if (exact) return exact;\n    if (scope !== document) {\n      const globalBtns = Array.from(document.querySelectorAll(\"button, .el-button, .ant-btn\"));\n      return globalBtns.find((b) => isElementVisible(b) && !b.disabled && matchText(b)) || null;\n    }\n    return null;\n  }\n\n  function buildShortcutsGroupHtml() {\n    return `\n      <button type=\"button\" class=\"dfmp-dg-el-btn\" data-dg-act=\"prev3m\" title=\"起止时间整体往前平移 3 个月\">上 3 个月</button>\n      <button type=\"button\" class=\"dfmp-dg-el-btn\" data-dg-act=\"next3m\" title=\"起止时间整体往后平移 3 个月\">下 3 个月</button>\n      <button type=\"button\" class=\"dfmp-dg-el-btn\" data-dg-act=\"7d\" title=\"最近 7 天\">近 7 天</button>\n      <button type=\"button\" class=\"dfmp-dg-el-btn\" data-dg-act=\"1m\" title=\"最近 1 个月\">近 1 个月</button>\n      <button type=\"button\" class=\"dfmp-dg-el-btn\" data-dg-act=\"3m\" title=\"最近 3 个月（合规满窗）\">近 3 个月</button>\n      <button type=\"button\" class=\"dfmp-dg-el-btn is-clear\" data-dg-act=\"clear\" title=\"同时清空当前项的开始时间和结束时间\">清除起止时间</button>\n    `;\n  }\n\n  /* ===== Order Detail Table Parser (Zero DOM Mutation of Original Vue Table!) ===== */\n  function isActionClickable(el) {\n    if (!el || el.nodeType !== 1) return false;\n    const tag = el.tagName;\n    if (tag === \"A\" || tag === \"BUTTON\") return true;\n    const cls = String(el.className || \"\");\n    if (/el-button|el-link|ant-btn|link|btn|click|action/i.test(cls)) return true;\n    if (el.getAttribute(\"role\") === \"button\" || el.hasAttribute(\"href\")) return true;\n    try {\n      if (getComputedStyle(el).cursor === \"pointer\") return true;\n    } catch {}\n    return false;\n  }\n\n  function extractCellPayload(valTd) {\n    const actions = [];\n    const seenEl = new Set();\n    const candidates = valTd.querySelectorAll(\"a, button, .el-button, .el-link, .ant-btn, span, div\");\n    for (const el of candidates) {\n      if (el.children.length > 0 && el.tagName !== \"BUTTON\" && el.tagName !== \"A\" && !/el-button|el-link|ant-btn/i.test(String(el.className || \"\"))) {\n        continue;\n      }\n      if (!isActionClickable(el)) continue;\n      // Skip nested spans inside an already-captured button/link\n      let parentCaptured = false;\n      for (const prev of seenEl) {\n        if (prev.contains(el)) { parentCaptured = true; break; }\n      }\n      if (parentCaptured) continue;\n      const txt = (el.textContent || \"\").replace(/\\s+/g, \" \").trim();\n      if (!txt || txt.length > 22) continue;\n      seenEl.add(el);\n      actions.push({ text: txt, el, isPrimaryBtn: el.tagName === \"BUTTON\" || /el-button|ant-btn/i.test(String(el.className || \"\")) });\n    }\n\n    // Collect pure display text excluding action button labels so specs stay crisp!\n    const clone = valTd.cloneNode(true);\n    // Preserve <br> line breaks cleanly before stripping action buttons\n    clone.querySelectorAll(\"br\").forEach((br) => br.replaceWith(\"\\n\"));\n    const cloneCands = clone.querySelectorAll(\"a, button, .el-button, .el-link, .ant-btn\");\n    cloneCands.forEach((n) => n.remove());\n    // Also remove pointer-cursor spans whose text matches an extracted action\n    const actionTexts = new Set(actions.map((a) => a.text));\n    clone.querySelectorAll(\"span\").forEach((sp) => {\n      const t = (sp.textContent || \"\").replace(/\\s+/g, \" \").trim();\n      if (actionTexts.has(t)) sp.remove();\n    });\n    const rawText = (clone.textContent || \"\")\n      .replace(/\\r/g, \"\")\n      .split(\"\\n\")\n      .map((s) => s.replace(/\\s+/g, \" \").trim())\n      .filter(Boolean)\n      .join(\"\\n\");\n\n    const fullText = (valTd.textContent || \"\").replace(/\\s+/g, \" \").trim();\n    return { text: rawText, fullText, actions, td: valTd };\n  }\n\n  const KNOWN_DETAIL_LABELS = new Set([\n    \"SMT订单编号\", \"SMT主要焊料\", \"BOM清单\", \"DFM结果\", \"订单备注\", \"工艺路径\",\n    \"个性化需求\", \"个性化服务详情\", \"是否开治具\", \"板材类型\", \"板子层数\",\n    \"元器件焊点\", \"板子尺寸\", \"板子厚度\", \"焊盘喷镀\", \"是否为返单\", \"装配位置\",\n    \"手焊层\", \"元器件总数\", \"交期修改\", \"交期变更原因\", \"坐标文件\", \"SMT病历单\",\n    \"QC记录\", \"贴片流水线进板尺寸\", \"客户编号\", \"贴片数量\", \"PCB订单编号\",\n    \"贴片层(SMT)\", \"插件层(THT)\", \"生产确认状态\", \"PCB拼版方式\", \"PCB工程文件\",\n    \"坐标拼版方式\", \"是否有X-ray\", \"订单联系人\", \"订单联系电话\", \"技术联系人\", \"技术联系电话\"\n  ]);\n\n  function resolveLabelWithSibling(el, expectedLabel) {\n    let cur = el;\n    for (let up = 0; cur && up < 5; up++, cur = cur.parentElement) {\n      if (cur.closest && cur.closest(\"#dfm-platform-root, .dfmp-berp-shell\")) return null;\n      if (normLabel(cur.textContent) !== expectedLabel) break;\n      if (cur.nextElementSibling) return cur;\n    }\n    return null;\n  }\n\n  function isFormOrListHeaderEl(el) {\n    if (!el || !el.closest) return false;\n    if (el.closest(\"thead, .el-table__header-wrapper, .el-form-item__label, .ant-form-item-label\")) return true;\n    const tag = el.tagName;\n    if (tag === \"LABEL\" && el.closest(\".el-form, .ant-form\")) return true;\n    return false;\n  }\n\n  function getSearchDocuments() {\n    const docs = [document];\n    try {\n      const iframes = document.querySelectorAll(\"iframe\");\n      for (const fr of iframes) {\n        try {\n          const d = fr.contentDocument;\n          if (d && d.body && !docs.includes(d)) docs.push(d);\n        } catch {}\n      }\n    } catch {}\n    return docs;\n  }\n\n  function findAllAnchorCandidates(doc) {\n    // Prioritize labels that ONLY appear inside the Order Detail grid (never in search forms or order-list headers!)\n    const anchors = [\n      \"SMT主要焊料\", \"贴片流水线进板尺寸\", \"个性化服务详情\", \"SMT病历单\",\n      \"坐标拼版方式\", \"元器件焊点\", \"BOM清单\", \"SMT订单编号\"\n    ];\n    const nodes = doc.querySelectorAll(\"td, th, div, span, label, dt, p, li, b, strong\");\n    const out = [];\n    const seen = new Set();\n    for (const target of anchors) {\n      for (const el of nodes) {\n        if (el.closest && el.closest(\"#dfm-platform-root, .dfmp-berp-shell\")) continue;\n        if (isFormOrListHeaderEl(el)) continue;\n        if (el.children.length > 4) continue;\n        if (normLabel(el.textContent) !== target) continue;\n        const resolved = resolveLabelWithSibling(el, target);\n        if (!resolved || seen.has(resolved) || isFormOrListHeaderEl(resolved)) continue;\n        if (!isElementVisible(resolved)) continue;\n        seen.add(resolved);\n        out.push(resolved);\n      }\n    }\n    return out;\n  }\n\n  function countDetailMarkers(text) {\n    if (!text) return 0;\n    let hits = 0;\n    for (const k of KNOWN_DETAIL_LABELS) {\n      if (text.includes(k)) hits++;\n      if (hits >= 8) return hits;\n    }\n    return hits;\n  }\n\n  function hasForeignPageChrome(el) {\n    return Boolean(el && el.querySelector && el.querySelector(\".el-pagination, .ant-pagination, .el-table__header-wrapper, .el-form\"));\n  }\n\n  function collectUnwrappedDetailRows(parentEl, anchorEl) {\n    const children = Array.from(parentEl.children);\n    const startIdx = children.findIndex((c) => c === anchorEl || c.contains(anchorEl));\n    if (startIdx < 0) return null;\n    const refChild = children[startIdx];\n    if (hasForeignPageChrome(refChild)) return null;\n    const refTag = refChild.tagName;\n    const refCls = String(refChild.className || \"\").trim();\n\n    const isDetailSibling = (c) => {\n      if (!c || c.id === \"dfm-platform-root\") return false;\n      if (c.classList && (c.classList.contains(\"dfmp-berp-shell\") || c.classList.contains(\"el-pagination\") || c.classList.contains(\"ant-pagination\"))) return false;\n      if (hasForeignPageChrome(c)) return false;\n      const txt = c.textContent || \"\";\n      if (countDetailMarkers(txt) >= 1) return true;\n      if (refCls && c.tagName === refTag && String(c.className || \"\").trim() === refCls) return true;\n      return false;\n    };\n\n    const rows = [refChild];\n    for (let i = startIdx - 1; i >= 0; i--) {\n      if (isDetailSibling(children[i])) rows.unshift(children[i]);\n      else break;\n    }\n    for (let i = startIdx + 1; i < children.length; i++) {\n      if (isDetailSibling(children[i])) rows.push(children[i]);\n      else break;\n    }\n    const combinedText = rows.map((r) => r.textContent || \"\").join(\" \");\n    return (rows.length >= 3 && countDetailMarkers(combinedText) >= 5) ? rows : null;\n  }\n\n  function findOrderDetailContainer() {\n    for (const doc of getSearchDocuments()) {\n      // 1) Fast path: standard HTML <table> (verify it actually parses >= 5 fields!)\n      const tables = doc.querySelectorAll(\"table\");\n      for (const tbl of tables) {\n        if (tbl.closest && tbl.closest(\"#dfm-platform-root, .dfmp-berp-shell\")) continue;\n        if (tbl.closest && tbl.closest(\".el-table__header-wrapper\")) continue;\n        if (tbl.rows.length < 4) continue;\n        if (countDetailMarkers(tbl.textContent || \"\") >= 5 && isElementVisible(tbl)) {\n          const testParsed = parseOrderDetailNodes([tbl], null);\n          if (testParsed.orderedKeys.length >= 5) {\n            return { doc, container: tbl, origNodes: [tbl], anchorEl: null };\n          }\n        }\n      }\n\n      // 2) Universal path: iterate ALL detail-only anchor candidates (never hijacked by search form or list table!)\n      const anchors = findAllAnchorCandidates(doc);\n      const triedContainers = new Set();\n      for (const anchorEl of anchors) {\n        let cur = anchorEl.parentElement;\n        let best = null;\n        let unwrapped = null;\n        for (let depth = 0; cur && cur !== doc.body && cur !== doc.documentElement && depth < 14; depth++, cur = cur.parentElement) {\n          if (cur.closest && cur.closest(\"#dfm-platform-root, .dfmp-berp-shell\")) { best = null; break; }\n          const hits = countDetailMarkers(cur.textContent || \"\");\n          if (hits >= 5) {\n            const hasChrome = hasForeignPageChrome(cur);\n            if (hasChrome) {\n              if (best) break;\n              unwrapped = collectUnwrappedDetailRows(cur, anchorEl);\n              break;\n            }\n            best = cur;\n            if (hits >= 8) break;\n          }\n        }\n        const candNodes = unwrapped || (best ? [best] : null);\n        if (!candNodes || !candNodes.length) continue;\n        const keyNode = candNodes[0];\n        if (triedContainers.has(keyNode)) continue;\n        triedContainers.add(keyNode);\n        const testParsed = parseOrderDetailNodes(candNodes, anchorEl);\n        if (testParsed.orderedKeys.length >= 5) {\n          return { doc, container: keyNode, origNodes: candNodes, anchorEl };\n        }\n      }\n    }\n    return null;\n  }\n\n  function diagnoseOrderDom() {\n    const docs = getSearchDocuments();\n    for (let di = 0; di < docs.length; di++) {\n      const d = docs[di];\n      const tag = di === 0 ? \"主文档\" : `同源iframe#${di}`;\n      const walker = d.createTreeWalker(d.body || d.documentElement, NodeFilter.SHOW_TEXT);\n      let node;\n      while ((node = walker.nextNode())) {\n        const t = (node.nodeValue || \"\").trim();\n        if (t === \"SMT主要焊料\" || t === \"BOM清单\" || t === \"贴片流水线进板尺寸\") {\n          const el = node.parentElement;\n          if (!el || (el.closest && el.closest(\"#dfm-platform-root, .dfmp-berp-shell\"))) continue;\n          const p1 = el.parentElement;\n          const p2 = p1 && p1.parentElement;\n          const desc = (e) => e ? `<${e.tagName.toLowerCase()}${e.className ? \".\" + String(e.className).trim().split(/\\s+/).slice(0, 2).join(\".\") : \"\"}>` : \"\";\n          const sib = el.nextElementSibling ? desc(el.nextElementSibling) : \"无兄弟\";\n          return `${tag}找到「${t}」: ${desc(el)}(右邻:${sib}) <- ${desc(p1)} <- ${desc(p2)}`;\n        }\n      }\n    }\n    const ifrCount = document.querySelectorAll(\"iframe\").length;\n    return `当前文档及同源iframe未见详情文本（页内iframe数:${ifrCount}）`;\n  }\n\n  function looksLikeGrayLabelBg(el) {\n    try {\n      const bg = getComputedStyle(el).backgroundColor || \"\";\n      const m = bg.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);\n      if (!m) return false;\n      const r = +m[1], g = +m[2], b = +m[3];\n      // Native ERP label cells are light cool-gray (#d8dfe8 ~ #eef2f7), NOT pure white (255,255,255) or transparent\n      return (r < 248 || g < 248 || b < 248) && r > 175 && g > 175 && b > 175;\n    } catch {\n      return false;\n    }\n  }\n\n  function parseOrderDetailNodes(origNodes, anchorEl) {\n    const fields = new Map();\n    const orderedKeys = [];\n    const nodesList = Array.isArray(origNodes) ? origNodes : [origNodes];\n\n    if (nodesList.length === 1 && nodesList[0].tagName === \"TABLE\") {\n      const tbl = nodesList[0];\n      for (const tr of Array.from(tbl.rows)) {\n        const cells = Array.from(tr.cells);\n        if (cells.length < 2) continue;\n        for (let i = 0; i < cells.length - 1; i += 2) {\n          const k = normLabel(cells[i].textContent);\n          if (!k || k.length > 20) continue;\n          const payload = extractCellPayload(cells[i + 1]);\n          if (!fields.has(k)) orderedKeys.push(k);\n          fields.set(k, { label: k, ...payload });\n        }\n      }\n      // If standard 2-cell pairing succeeded (>= 5 known/clean keys), return directly;\n      // otherwise fall through to universal DOM pair extraction (e.g. cell-wrapped <el-descriptions> tables)!\n      if (orderedKeys.length >= 5) {\n        return { fields, orderedKeys };\n      }\n      fields.clear();\n      orderedKeys.length = 0;\n    }\n\n    // Universal DOM pair extraction for <div> / .el-row / .el-col / CSS grid / flex / multi-table / cell-wrapped layouts\n    const anchorClass = anchorEl ? String(anchorEl.className || \"\").trim() : \"\";\n    for (const root of nodesList) {\n      const candidates = root.querySelectorAll(\"td, th, div, span, label, dt, p, li, b, strong\");\n      for (const el of candidates) {\n        if (el.children.length > 4) continue;\n        const k = normLabel(el.textContent);\n        if (!k || k.length > 18 || fields.has(k)) continue;\n\n        const labelEl = resolveLabelWithSibling(el, k);\n        if (!labelEl) continue;\n        const valEl = labelEl.nextElementSibling;\n        if (!valEl) continue;\n\n        const isKnown = KNOWN_DETAIL_LABELS.has(k);\n        const sameClass = Boolean(anchorClass && String(labelEl.className || \"\").trim() === anchorClass);\n        if (!isKnown && !(sameClass && looksLikeGrayLabelBg(labelEl))) continue;\n        // Avoid capturing a value cell whose own text accidentally equals a label name\n        if (labelEl.previousElementSibling && KNOWN_DETAIL_LABELS.has(normLabel(labelEl.previousElementSibling.textContent))) continue;\n\n        const payload = extractCellPayload(valEl);\n        orderedKeys.push(k);\n        fields.set(k, { label: k, ...payload });\n      }\n    }\n    return { fields, orderedKeys };\n  }\n\n  function buildActionChipLabel(fieldLabel, actText) {\n    const a = String(actText || \"\").trim();\n    if (fieldLabel === \"个性化服务详情\") {\n      return a.includes(\"跳\") ? \"个性化跳转\" : \"个性化详情\";\n    }\n    if (/^(查看|下载|编辑|查看详情|点击跳转)$/.test(a)) {\n      const shortMap = {\n        \"DFM结果\": \"DFM 结果\",\n        \"交期变更原因\": \"交期变更原因\",\n        \"QC记录\": \"QC 记录\",\n        \"PCB拼版方式\": \"PCB 拼版方式\",\n        \"PCB工程文件\": \"下载 PCB 工程文件\",\n        \"SMT病历单\": `SMT 病历单(${a})`\n      };\n      if (fieldLabel === \"PCB工程文件\" && a === \"下载\") return \"下载 PCB 工程文件\";\n      if (shortMap[fieldLabel]) return shortMap[fieldLabel];\n      return `${fieldLabel} · ${a}`;\n    }\n    return a;\n  }\n\n  function detectPageNavTargets() {\n    const items = [];\n    const seen = new Set();\n    const els = document.querySelectorAll(\".el-tabs__item, .ant-tabs-tab, .el-menu-item, a[href]\");\n    for (const el of els) {\n      if (el.closest && el.closest(\"#dfm-platform-root, .dfmp-berp-shell, table\")) continue;\n      if (!isElementVisible(el)) continue;\n      const txt = (el.textContent || \"\").replace(/\\s+/g, \"\").trim();\n      if (!txt || txt.length > 14 || seen.has(txt)) continue;\n      if (/PCB|钢网|治具|贴片|工程|BOM|DFM|拼版|附件|工单|报废|质检/i.test(txt)) {\n        seen.add(txt);\n        items.push({ label: txt, el });\n      }\n    }\n    return items;\n  }\n\n  const betterErpPlugin = {\n    apiVersion: 1,\n    id: \"erp-date-guard\",\n    name: \"更好的ERP\",\n    shortName: \"更好的ERP\",\n    version: \"2.2.0\",\n    category: \"ERP 效率\",\n    author: \"SMT DFM Team\",\n    shortcut: \"\",\n    defaultEnabled: true,\n    description: \"全方位优化嘉立创 ERP 操作体验：① 订单详情页智能分层重构为「功能区（含 PCB/钢网超链接）+ 订单详情区 + 次要数据区（默认折叠）」；② 搜索页日期防呆自动对齐 3 个月并原生融入日历左侧翻窗与一键清除起止时间。\",\n    highlights: [\n      \"订单详情页三层重构：顶部「功能区」聚合全部查看/下载操作与 PCB/钢网等跨页超链接；中部「订单详情区」突出个性化需求、备注与核心工艺参数；底部「次要数据区」默认折叠降低视觉噪音\",\n      \"零侵入不破坏原页 Vue 事件：保留原表并支持一键切换查看原表，所有按钮实时代理原表点击且不发起任何额外网络请求\",\n      \"搜索日期防呆快查：改单边日期超 3 个月自动对齐，点击打开日历时在左侧原生栏提供上/下 3 个月、近 7 天/1 月/3 月及清除起止时间\"\n    ],\n    usage: [\n      \"1. 打开 ERP 订单详情页自动呈现「功能区 / 订单详情区 / 次要数据区（折叠）」三层视图，点右上角「原表」可随时切回\",\n      \"2. 在功能区直接点 PCB / 钢网等快捷超链接直达对应位置（点右侧齿轮可自定义链接模板）\",\n      \"3. 在工程列表页点击日期框修改时间时，直接在日历左侧栏使用上/下 3 个月或「清除起止时间」\"\n    ],\n    tags: [\"更好的ERP\", \"订单详情分层\", \"PCB钢网直达\", \"日期防呆\", \"左侧快捷栏\"],\n    icon: B_ICONS.main,\n    pedestal: {\n      preset: \"gallery-white\",\n      depth: 48,\n      thickness: 38,\n      plaqueText: \"BETTER ERP\",\n      pattern: \"bevel\"\n    },\n\n    mount(ctx) {\n      const { ui, storage } = ctx;\n\n      // Persistent settings\n      let autoGuard = storage.get(\"autoGuard\", true) !== false;\n      let autoSearch = storage.get(\"autoSearch\", true) !== false;\n      let showLeftShortcuts = storage.get(\"showLeftShortcuts\", true) !== false;\n      let orderRedesignOn = storage.get(\"orderRedesignOn\", true) !== false;\n      let spanMode = storage.get(\"spanMode\", \"89d\");\n      if (![\"89d\", \"90d\", \"3months\"].includes(spanMode)) spanMode = \"89d\";\n\n      let customLinks = storage.get(\"quickLinks\", null);\n      if (!Array.isArray(customLinks) || customLinks.length === 0) {\n        customLinks = DEFAULT_QUICK_LINKS.map((x) => ({ ...x }));\n      }\n\n      const tracked = new Map();\n      let activeWidget = null;\n      let activePickerPanel = null;\n      let scanTimer = 0;\n      let pollTimer = 0;\n      let pickerSyncTimer = 0;\n      let sidePanelOpen = false;\n      let sideBodyRef = null;\n      let sideRenderedListRef = null;\n\n      // Order detail redesign state\n      let currentOrderDoc = document;\n      let currentOrderContainer = null;\n      let currentOrderOrigNodes = [];\n      let currentOrderAnchor = null;\n      let orderShellEl = null;\n      let orderSig = \"\";\n      let lastOrderDiag = \"\";\n      let secondaryExpanded = false; // Default collapsed!\n      let showingOrigTable = false;\n      let linkEditorOpen = false;\n      let liveActionRegistry = [];\n\n      /* ===== Self-Contained Native ERP Flat Table CSS (Matches JLC ERP Visual Language 1:1!) ===== */\n      const INLINE_CSS_TEXT = `\n          /* Left-sidebar native calendar shortcuts */\n          .dfmp-dg-el-group{margin-top:6px;padding-top:6px;border-top:1px solid #e4e7ed;display:flex;flex-direction:column;}\n          .dfmp-dg-el-btn{display:flex;align-items:center;gap:5px;width:100%;border:0;background:transparent;line-height:26px;font-size:13px;color:#606266;padding:0 8px 0 12px;text-align:left;outline:none;cursor:pointer;font-family:inherit;white-space:nowrap;}\n          .dfmp-dg-el-btn:hover{color:#409eff;background:rgba(64,158,255,0.06);}\n          .dfmp-dg-el-btn.is-clear{margin-top:5px;padding-top:5px;border-top:1px solid #ebeef5;color:#909399;}\n          .dfmp-dg-el-btn.is-clear:hover{color:#f56c6c;background:rgba(245,108,108,0.06);}\n          .dfmp-dg-left-rail{position:fixed;z-index:99996;pointer-events:auto;display:none;flex-direction:column;width:108px;padding:6px 0;border-radius:4px 0 0 4px;background:#fff;border:1px solid #e4e7ed;border-right:none;box-shadow:-2px 2px 10px rgba(0,0,0,0.08);user-select:none;}\n          .dfmp-dg-left-rail.open{display:flex;}\n          .dfmp-dg-left-rail .dfmp-dg-el-group{margin-top:0;padding-top:0;border-top:none;}\n          .dfmp-dg-btn.is-danger:hover{border-color:#f87171;color:#dc2626;background:rgba(239,68,68,0.12);}\n\n          /* Order Detail 3-Layer Native ERP Flat Table Style (Minimal Visual Delta!) */\n          .dfmp-berp-orig-hidden{display:none !important;}\n          .dfmp-berp-shell{display:flex;flex-direction:column;gap:8px;margin:6px 0 10px;font-family:inherit;font-size:13px;color:#303133;}\n          .dfmp-berp-box{background:#ffffff;border:1px solid #d7dee7;border-radius:2px;overflow:hidden;}\n          .dfmp-berp-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 12px 5px 9px;background:#eef2f7;border-left:3px solid #409eff;border-bottom:1px solid #d7dee7;font-size:13px;font-weight:700;color:#303133;}\n          .dfmp-berp-bar-l{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;}\n          .dfmp-berp-bar-sub{font-size:12px;font-weight:400;color:#606266;}\n          .dfmp-berp-bar-r{display:inline-flex;align-items:center;gap:10px;padding-right:42px;}\n          .dfmp-berp-order-code{font-family:Consolas,Menlo,monospace;font-size:13.5px;font-weight:700;color:#303133;cursor:pointer;display:inline-flex;align-items:center;gap:4px;}\n          .dfmp-berp-order-code:hover{color:#409eff;}\n          .dfmp-berp-tag{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:2px;font-size:11.5px;font-weight:500;border:1px solid #d7dee7;background:#ffffff;color:#606266;}\n          .dfmp-berp-tag.is-warn{background:#fdf6ec;border-color:#f5dab1;color:#e6a23c;font-weight:600;}\n          .dfmp-berp-text-btn{border:none;background:transparent;padding:0;margin:0;color:#409eff;font-size:12.5px;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:3px;text-decoration:none;}\n          .dfmp-berp-text-btn:hover{color:#66b1ff;text-decoration:underline;}\n\n          /* Native ERP 4-column flat bordered table */\n          .dfmp-berp-tbl{width:100%;border-collapse:collapse;table-layout:fixed;background:#ffffff;font-size:13px;color:#303133;}\n          .dfmp-berp-tbl td{border-bottom:1px solid #e4e8ef;border-right:1px solid #e4e8ef;padding:6px 10px;line-height:1.5;vertical-align:middle;word-break:break-word;}\n          .dfmp-berp-tbl tr:last-child td{border-bottom:none;}\n          .dfmp-berp-tbl td:last-child{border-right:none;}\n          .dfmp-berp-tbl td.k{width:138px;background:#e4e9f0;color:#303133;text-align:center;font-weight:500;}\n          .dfmp-berp-tbl td.v{background:#ffffff;color:#303133;}\n          .dfmp-berp-tbl td.v.is-warn-cell{background:#fdf6ec;color:#606266;}\n          .dfmp-berp-links{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;}\n          .dfmp-berp-link{border:none;background:transparent;padding:0;color:#409eff;font-size:13px;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:3px;text-decoration:none;white-space:nowrap;}\n          .dfmp-berp-link:hover{color:#66b1ff;text-decoration:underline;}\n          .dfmp-berp-inline-btn{height:22px;padding:0 8px;border-radius:3px;border:1px solid #409eff;background:#409eff;color:#ffffff;font-size:11.5px;font-family:inherit;cursor:pointer;margin-left:6px;}\n          .dfmp-berp-inline-btn:hover{background:#66b1ff;border-color:#66b1ff;}\n\n          /* Collapsible Secondary Data Zone */\n          .dfmp-berp-bar.is-toggle{cursor:pointer;user-select:none;border-bottom:none;}\n          .dfmp-berp-bar.is-toggle:hover{background:#dce3ec;}\n          .dfmp-berp-box.is-open .dfmp-berp-bar.is-toggle{border-bottom:1px solid #d7dee7;}\n          .dfmp-berp-chev{display:inline-flex;align-items:center;transition:transform 0.16s ease;color:#606266;}\n          .dfmp-berp-box.is-open .dfmp-berp-chev{transform:rotate(180deg);}\n          .dfmp-berp-sec-body{display:none;}\n          .dfmp-berp-box.is-open .dfmp-berp-sec-body{display:block;}\n\n          /* Inline quick-link config row */\n          .dfmp-berp-link-cfg{padding:8px 12px;background:#f7f9fc;border-top:1px solid #e4e8ef;display:flex;flex-direction:column;gap:6px;font-size:12px;}\n          .dfmp-berp-link-cfg-row{display:flex;align-items:center;gap:6px;}\n          .dfmp-berp-link-cfg-row input{height:26px;padding:0 8px;border-radius:3px;border:1px solid #dcdfe6;font-size:12px;font-family:Consolas,monospace;color:#303133;background:#fff;}\n          .dfmp-berp-link-cfg-row input.lbl-in{width:96px;font-family:inherit;}\n          .dfmp-berp-link-cfg-row input.url-in{flex:1;}\n        `;\n      function ensureStyleInDoc(targetDoc) {\n        if (!targetDoc) return;\n        let st = targetDoc.getElementById(\"dfmp-berp-inline-style\");\n        if (!st) {\n          st = targetDoc.createElement(\"style\");\n          st.id = \"dfmp-berp-inline-style\";\n          st.textContent = INLINE_CSS_TEXT;\n          (targetDoc.head || targetDoc.documentElement).appendChild(st);\n        }\n      }\n      ensureStyleInDoc(document);\n\n      /* ===== Fallback Flush Left Rail (for calendar popups without built-in sidebar) ===== */\n      const leftRail = document.createElement(\"div\");\n      leftRail.className = \"dfmp-dg-left-rail\";\n      leftRail.innerHTML = `<div class=\"dfmp-dg-el-group\">${buildShortcutsGroupHtml()}</div>`;\n      ui.root.appendChild(leftRail);\n\n      leftRail.addEventListener(\"mousedown\", (e) => e.preventDefault());\n      leftRail.addEventListener(\"click\", (e) => {\n        const btn = e.target.closest && e.target.closest(\"[data-dg-act]\");\n        if (!btn || !activeWidget) return;\n        e.stopPropagation();\n        runQuickAction(activeWidget, btn.getAttribute(\"data-dg-act\"), { closePopup: true });\n      });\n\n      function updateDockState() {\n        const activeCount = tracked.size + (currentOrderContainer && orderRedesignOn ? 1 : 0);\n        ui.setButtonActive(autoGuard || orderRedesignOn || sidePanelOpen);\n        ui.setButtonBadge(activeCount > 0 ? activeCount : 0);\n      }\n\n      /* =========================================================================\n       * PART A: Order Detail 3-Layer Native Flat Table Redesign\n       * ========================================================================= */\n      function resolveTemplateUrl(tpl, vars) {\n        return String(tpl || \"\")\n          .replace(/\\{smtOrder\\}/g, encodeURIComponent(vars.smtOrder || \"\"))\n          .replace(/\\{pcbOrder\\}/g, encodeURIComponent(vars.pcbOrder || \"\"))\n          .replace(/\\{customerCode\\}/g, encodeURIComponent(vars.customerCode || \"\"));\n      }\n\n      function unmountOrderRedesign() {\n        for (const n of currentOrderOrigNodes) {\n          if (n && n.classList) n.classList.remove(\"dfmp-berp-orig-hidden\");\n        }\n        if (orderShellEl && orderShellEl.parentElement) {\n          orderShellEl.remove();\n        }\n        orderShellEl = null;\n        currentOrderContainer = null;\n        currentOrderOrigNodes = [];\n        currentOrderAnchor = null;\n        orderSig = \"\";\n        liveActionRegistry = [];\n      }\n\n      function buildNativePairsRowsHtml(items) {\n        const rows = [];\n        for (let i = 0; i < items.length; i++) {\n          const a = items[i];\n          if (a.fullRow) {\n            rows.push(`\n              <tr>\n                <td class=\"k\">${esc(a.label)}</td>\n                <td class=\"v ${a.warn ? \"is-warn-cell\" : \"\"}\" colspan=\"3\" style=\"white-space:pre-line;\">${esc(a.text || \"\")}${(a.inlineActs || []).map((ia) => `<button type=\"button\" class=\"dfmp-berp-inline-btn\" data-proxy-act=\"${ia.aid}\">${esc(ia.text)}</button>`).join(\"\")}</td>\n              </tr>\n            `);\n            continue;\n          }\n          const b = (i + 1 < items.length && !items[i + 1].fullRow) ? items[++i] : null;\n          const renderVal = (item) => {\n            if (!item) return \"\";\n            const txtHtml = esc(item.text || \"\").replace(/\\n/g, \"<br/>\");\n            const btnsHtml = (item.inlineActs || []).map((ia) => {\n              const cls = ia.isPrimaryBtn ? \"dfmp-berp-inline-btn\" : \"dfmp-berp-link\";\n              const sp = ia.isPrimaryBtn ? \"\" : ' style=\"margin-left:8px;\"';\n              return `<button type=\"button\" class=\"${cls}\"${sp} data-proxy-act=\"${ia.aid}\">${esc(ia.text)}</button>`;\n            }).join(\"\");\n            return `${txtHtml}${btnsHtml}`;\n          };\n          if (b) {\n            rows.push(`\n              <tr>\n                <td class=\"k\">${esc(a.label)}</td>\n                <td class=\"v ${a.warn ? \"is-warn-cell\" : \"\"}\">${renderVal(a)}</td>\n                <td class=\"k\">${esc(b.label)}</td>\n                <td class=\"v ${b.warn ? \"is-warn-cell\" : \"\"}\">${renderVal(b)}</td>\n              </tr>\n            `);\n          } else {\n            rows.push(`\n              <tr>\n                <td class=\"k\">${esc(a.label)}</td>\n                <td class=\"v ${a.warn ? \"is-warn-cell\" : \"\"}\" colspan=\"3\">${renderVal(a)}</td>\n              </tr>\n            `);\n          }\n        }\n        return rows.join(\"\");\n      }\n\n      function renderOrderDetailShell(targetDoc, container, origNodes, anchorEl, forceRebuild) {\n        const doc = targetDoc || document;\n        const nodesList = Array.isArray(origNodes) && origNodes.length ? origNodes : (container ? [container] : []);\n        if (!orderRedesignOn || !container || !doc.contains(container) || !nodesList.length) {\n          if (orderShellEl) unmountOrderRedesign();\n          return;\n        }\n        ensureStyleInDoc(doc);\n        const parsed = parseOrderDetailNodes(nodesList, anchorEl);\n        if (parsed.orderedKeys.length < 5) return;\n\n        const sigParts = [\n          showingOrigTable ? \"orig\" : \"layered\",\n          secondaryExpanded ? \"open\" : \"closed\",\n          linkEditorOpen ? \"edit\" : \"view\"\n        ];\n        for (const k of parsed.orderedKeys) {\n          const f = parsed.fields.get(k);\n          sigParts.push(`${k}=${f.fullText}`);\n        }\n        const nextSig = sigParts.join(\"|\");\n        if (!forceRebuild && currentOrderContainer === container && orderShellEl && doc.contains(orderShellEl) && nextSig === orderSig) {\n          return;\n        }\n\n        const newlyDetected = !currentOrderContainer || currentOrderContainer !== container;\n        if (newlyDetected && currentOrderOrigNodes.length) {\n          for (const n of currentOrderOrigNodes) {\n            if (n && n.classList) n.classList.remove(\"dfmp-berp-orig-hidden\");\n          }\n        }\n        currentOrderDoc = doc;\n        currentOrderContainer = container;\n        currentOrderOrigNodes = nodesList;\n        currentOrderAnchor = anchorEl;\n        orderSig = nextSig;\n        lastOrderDiag = \"\";\n\n        if (!orderShellEl || !doc.contains(orderShellEl)) {\n          orderShellEl = doc.createElement(\"div\");\n          orderShellEl.className = \"dfmp-berp-shell\";\n          nodesList[0].parentElement.insertBefore(orderShellEl, nodesList[0]);\n        }\n\n        for (const n of nodesList) {\n          if (n && n.classList) n.classList.toggle(\"dfmp-berp-orig-hidden\", !showingOrigTable);\n        }\n\n        const fSmt = parsed.fields.get(\"SMT订单编号\");\n        const fPcb = parsed.fields.get(\"PCB订单编号\");\n        const fCust = parsed.fields.get(\"客户编号\");\n        const fCustom = parsed.fields.get(\"个性化需求\");\n\n        const smtRaw = fSmt ? fSmt.text : \"\";\n        const smtCodeMatch = smtRaw.match(/[A-Za-z]{2,}\\d{6,}/);\n        const smtOrder = smtCodeMatch ? smtCodeMatch[0] : smtRaw.split(/[（(]/)[0].trim();\n        const pcbOrder = fPcb ? fPcb.text.trim() : \"\";\n        const customerCode = fCust ? fCust.text.trim() : \"\";\n        const tplVars = { smtOrder, pcbOrder, customerCode };\n\n        liveActionRegistry = [];\n        const regAct = (el) => {\n          const idx = liveActionRegistry.length;\n          liveActionRegistry.push(el);\n          return idx;\n        };\n\n        // Layer 1 native actions (all links/buttons extracted from original detail)\n        const nativeActions = [];\n        const actionSourceKeys = [\n          \"SMT订单编号\", \"BOM清单\", \"DFM结果\", \"坐标文件\",\n          \"PCB拼版方式\", \"板子尺寸\", \"PCB工程文件\", \"SMT病历单\",\n          \"QC记录\", \"个性化服务详情\", \"交期变更原因\"\n        ];\n        for (const k of actionSourceKeys) {\n          const f = parsed.fields.get(k);\n          if (!f || !f.actions.length) continue;\n          for (const a of f.actions) {\n            nativeActions.push({\n              aid: regAct(a.el),\n              label: buildActionChipLabel(k, a.text)\n            });\n          }\n        }\n\n        const pageTabs = detectPageNavTargets();\n        const quickLinkItems = customLinks.map((lnk) => {\n          const tabRe = lnk.matchTab instanceof RegExp\n            ? lnk.matchTab\n            : (lnk.id === \"pcb\" ? /PCB|板厂|拼版/i : (lnk.id === \"stencil\" ? /钢网|开孔|治具/i : null));\n          const liveTab = tabRe ? pageTabs.find((t) => tabRe.test(t.label)) : null;\n          const liveTabIdx = liveTab ? regAct(liveTab.el) : -1;\n          const resolvedUrl = resolveTemplateUrl(lnk.url, tplVars);\n          return { ...lnk, liveTabIdx, liveTabLabel: liveTab ? liveTab.label : \"\", resolvedUrl };\n        });\n\n        // Layer 2 (订单详情区): Native 4-column table rows (matching original ERP visual style!)\n        const primaryRowsOrder = [\n          \"SMT订单编号\", \"SMT主要焊料\",\n          \"订单备注\", \"工艺路径\",\n          \"个性化需求\",\n          \"贴片数量\", \"生产确认状态\",\n          \"贴片层(SMT)\", \"装配位置\",\n          \"插件层(THT)\", \"手焊层\",\n          \"板材类型\", \"板子层数\",\n          \"板子厚度\", \"焊盘喷镀\",\n          \"板子尺寸\", \"坐标拼版方式\",\n          \"元器件总数\", \"元器件焊点\",\n          \"交期修改\", \"是否开治具\",\n          \"客户编号\", \"PCB订单编号\"\n        ];\n        const primaryItems = [];\n        const secondaryItems = [];\n        const consumed = new Set([...ACTION_ONLY_LABELS]);\n\n        for (const pk of primaryRowsOrder) {\n          const f = parsed.fields.get(pk);\n          if (!f) continue;\n          consumed.add(pk);\n          const isCustomNeed = pk === \"个性化需求\" && /需要/.test(f.text) && !/不需要/.test(f.text);\n          primaryItems.push({\n            label: f.label,\n            text: f.text,\n            fullRow: pk === \"个性化需求\",\n            warn: isCustomNeed\n          });\n        }\n\n        for (const sk of SECONDARY_DETAIL_ORDER) {\n          const f = parsed.fields.get(sk);\n          if (!f) continue;\n          consumed.add(sk);\n          const inlineActs = f.actions.map((a) => ({ text: a.text, aid: regAct(a.el), isPrimaryBtn: a.isPrimaryBtn }));\n          secondaryItems.push({ label: f.label, text: f.text, inlineActs });\n        }\n\n        for (const k of parsed.orderedKeys) {\n          if (consumed.has(k)) continue;\n          const f = parsed.fields.get(k);\n          const inlineActs = f.actions.map((a) => ({ text: a.text, aid: regAct(a.el), isPrimaryBtn: a.isPrimaryBtn }));\n          secondaryItems.push({ label: f.label, text: f.text, inlineActs });\n        }\n\n        const needCustom = fCustom && /需要/.test(fCustom.text) && !/不需要/.test(fCustom.text);\n\n        const linkEditorHtml = linkEditorOpen\n          ? `<div class=\"dfmp-berp-link-cfg\">\n              <div style=\"color:#606266;display:flex;justify-content:space-between;align-items:center;\">\n                <span>自定义快捷超链接（可用变量：<code>{smtOrder}</code> <code>{pcbOrder}</code> <code>{customerCode}</code>）</span>\n                <button type=\"button\" class=\"dfmp-berp-text-btn\" id=\"dfmp-berp-reset-links\">恢复默认</button>\n              </div>\n              ${customLinks.map((lnk, i) => `\n                <div class=\"dfmp-berp-link-cfg-row\">\n                  <input type=\"text\" class=\"lbl-in\" data-lidx=\"${i}\" data-lprop=\"label\" value=\"${esc(lnk.label)}\" placeholder=\"名称\" />\n                  <input type=\"text\" class=\"url-in\" data-lidx=\"${i}\" data-lprop=\"url\" value=\"${esc(lnk.url)}\" placeholder=\"https://...\" />\n                </div>\n              `).join(\"\")}\n              <div style=\"display:flex;justify-content:flex-end;gap:10px;\">\n                <button type=\"button\" class=\"dfmp-berp-text-btn\" style=\"color:#606266;\" id=\"dfmp-berp-cancel-links\">取消</button>\n                <button type=\"button\" class=\"dfmp-berp-inline-btn\" id=\"dfmp-berp-save-links\">保存链接</button>\n              </div>\n            </div>`\n          : \"\";\n\n        orderShellEl.innerHTML = `\n          <!-- 区块 1: 功能区（原生表格风） -->\n          <div class=\"dfmp-berp-box\">\n            <div class=\"dfmp-berp-bar\">\n              <span class=\"dfmp-berp-bar-l\">\n                <span>功能区</span>\n                ${smtOrder ? `<span class=\"dfmp-berp-order-code\" id=\"dfmp-berp-copy-order\" title=\"点击复制订单号\">${esc(smtOrder)}${B_ICONS.copy}</span>` : \"\"}\n                ${needCustom ? `<span class=\"dfmp-berp-tag is-warn\">有个性化需求</span>` : \"\"}\n              </span>\n              <span class=\"dfmp-berp-bar-r\">\n                <button type=\"button\" class=\"dfmp-berp-text-btn\" id=\"dfmp-berp-cfg-links\">${B_ICONS.settings}<span>配置超链接</span></button>\n                <button type=\"button\" class=\"dfmp-berp-text-btn\" id=\"dfmp-berp-toggle-orig\">${B_ICONS.table}<span>${showingOrigTable ? \"隐藏原表\" : \"显示原表\"}</span></button>\n              </span>\n            </div>\n            <table class=\"dfmp-berp-tbl\">\n              <tbody>\n                <tr>\n                  <td class=\"k\">快捷跳转</td>\n                  <td class=\"v\" colspan=\"3\">\n                    <div class=\"dfmp-berp-links\">\n                      ${quickLinkItems.map((ql) => {\n                        const ico = B_ICONS[ql.icon] || B_ICONS.link;\n                        if (ql.liveTabIdx >= 0) {\n                          return `<button type=\"button\" class=\"dfmp-berp-link\" data-proxy-act=\"${ql.liveTabIdx}\" title=\"直达当前页「${esc(ql.liveTabLabel)}」\">${ico}<span>${esc(ql.label)}</span></button>`;\n                        }\n                        return `<a class=\"dfmp-berp-link\" href=\"${esc(ql.resolvedUrl)}\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"${esc(ql.resolvedUrl)}\">${ico}<span>${esc(ql.label)}</span>${B_ICONS.link}</a>`;\n                      }).join(\"\")}\n                    </div>\n                  </td>\n                </tr>\n                ${nativeActions.length ? `\n                <tr>\n                  <td class=\"k\">本单功能</td>\n                  <td class=\"v\" colspan=\"3\">\n                    <div class=\"dfmp-berp-links\">\n                      ${nativeActions.map((a) => `<button type=\"button\" class=\"dfmp-berp-link\" data-proxy-act=\"${a.aid}\">${esc(a.label)}</button>`).join(\"\")}\n                    </div>\n                  </td>\n                </tr>` : \"\"}\n              </tbody>\n            </table>\n            ${linkEditorHtml}\n          </div>\n\n          <!-- 区块 2: 订单详情区（与原 ERP 完全一致的四列平铺表格） -->\n          <div class=\"dfmp-berp-box\">\n            <div class=\"dfmp-berp-bar\">\n              <span class=\"dfmp-berp-bar-l\">\n                <span>订单详情区</span>\n                <span class=\"dfmp-berp-bar-sub\">核心工艺、板件规格与生产信息</span>\n              </span>\n            </div>\n            <table class=\"dfmp-berp-tbl\">\n              <tbody>\n                ${buildNativePairsRowsHtml(primaryItems)}\n              </tbody>\n            </table>\n          </div>\n\n          <!-- 区块 3: 次要数据区（默认折叠） -->\n          <div class=\"dfmp-berp-box ${secondaryExpanded ? \"is-open\" : \"\"}\" id=\"dfmp-berp-secondary\">\n            <div class=\"dfmp-berp-bar is-toggle\" id=\"dfmp-berp-toggle-sec\">\n              <span class=\"dfmp-berp-bar-l\">\n                <span>次要数据区</span>\n                <span class=\"dfmp-berp-bar-sub\">联系人、联系电话、流水线进板、返单与 X-ray 等（共 ${secondaryItems.length} 项）</span>\n              </span>\n              <span class=\"dfmp-berp-bar-r\">\n                <span style=\"font-size:12px;font-weight:400;color:#409eff;\">${secondaryExpanded ? \"收起\" : \"展开\"}</span>\n                <span class=\"dfmp-berp-chev\">${B_ICONS.chevDown}</span>\n              </span>\n            </div>\n            <div class=\"dfmp-berp-sec-body\">\n              <table class=\"dfmp-berp-tbl\">\n                <tbody>\n                  ${buildNativePairsRowsHtml(secondaryItems)}\n                </tbody>\n              </table>\n            </div>\n          </div>\n        `;\n\n        const copyOrderBtn = orderShellEl.querySelector(\"#dfmp-berp-copy-order\");\n        if (copyOrderBtn && smtOrder) {\n          copyOrderBtn.onclick = async () => {\n            await copyTextReliable(smtOrder);\n            ui.toast(`已复制订单编号：${smtOrder}`, 1800);\n          };\n        }\n        const toggleOrigBtn = orderShellEl.querySelector(\"#dfmp-berp-toggle-orig\");\n        if (toggleOrigBtn) {\n          toggleOrigBtn.onclick = () => {\n            showingOrigTable = !showingOrigTable;\n            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);\n          };\n        }\n        const toggleSecHead = orderShellEl.querySelector(\"#dfmp-berp-toggle-sec\");\n        if (toggleSecHead) {\n          toggleSecHead.onclick = () => {\n            secondaryExpanded = !secondaryExpanded;\n            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);\n          };\n        }\n        const cfgLinksBtn = orderShellEl.querySelector(\"#dfmp-berp-cfg-links\");\n        if (cfgLinksBtn) {\n          cfgLinksBtn.onclick = () => {\n            linkEditorOpen = !linkEditorOpen;\n            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);\n          };\n        }\n        const saveLinksBtn = orderShellEl.querySelector(\"#dfmp-berp-save-links\");\n        if (saveLinksBtn) {\n          saveLinksBtn.onclick = () => {\n            const next = customLinks.map((x) => ({ ...x }));\n            orderShellEl.querySelectorAll(\"[data-lidx]\").forEach((inp) => {\n              const i = Number(inp.getAttribute(\"data-lidx\"));\n              const prop = inp.getAttribute(\"data-lprop\");\n              if (next[i] && prop) next[i][prop] = inp.value.trim();\n            });\n            customLinks = next.filter((x) => x.label && x.url);\n            storage.set(\"quickLinks\", customLinks);\n            linkEditorOpen = false;\n            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);\n            ui.toast(\"已保存快捷超链接配置\", 1800);\n          };\n        }\n        const cancelLinksBtn = orderShellEl.querySelector(\"#dfmp-berp-cancel-links\");\n        if (cancelLinksBtn) {\n          cancelLinksBtn.onclick = () => {\n            linkEditorOpen = false;\n            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);\n          };\n        }\n        const resetLinksBtn = orderShellEl.querySelector(\"#dfmp-berp-reset-links\");\n        if (resetLinksBtn) {\n          resetLinksBtn.onclick = () => {\n            customLinks = DEFAULT_QUICK_LINKS.map((x) => ({ ...x }));\n            storage.set(\"quickLinks\", customLinks);\n            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);\n            ui.toast(\"已恢复默认超链接模板\", 1800);\n          };\n        }\n\n        orderShellEl.querySelectorAll(\"[data-proxy-act]\").forEach((btn) => {\n          btn.addEventListener(\"click\", (e) => {\n            e.stopPropagation();\n            const aid = Number(btn.getAttribute(\"data-proxy-act\"));\n            const origEl = liveActionRegistry[aid];\n            if (origEl && doc.contains(origEl)) {\n              origEl.click();\n              setTimeout(() => {\n                if (currentOrderContainer) renderOrderDetailShell(currentOrderDoc, currentOrderContainer, currentOrderOrigNodes, currentOrderAnchor, false);\n              }, 260);\n            }\n          });\n        });\n\n        updateDockState();\n        if (newlyDetected && sidePanelOpen) renderSidePanelContent();\n      }\n\n      function scanOrderDetailPage() {\n        if (!orderRedesignOn) {\n          if (orderShellEl) unmountOrderRedesign();\n          return;\n        }\n        // Keep watching existing container even while hidden (so Vue switching to another order updates cleanly!)\n        if (currentOrderContainer && currentOrderDoc && currentOrderDoc.contains(currentOrderContainer)) {\n          renderOrderDetailShell(currentOrderDoc, currentOrderContainer, currentOrderOrigNodes, currentOrderAnchor, false);\n          return;\n        }\n        const hit = findOrderDetailContainer();\n        if (hit && hit.container) {\n          renderOrderDetailShell(hit.doc, hit.container, hit.origNodes, hit.anchorEl, false);\n        } else if (currentOrderContainer && (!currentOrderDoc || !currentOrderDoc.contains(currentOrderContainer))) {\n          unmountOrderRedesign();\n          updateDockState();\n        }\n      }\n\n      /* =========================================================================\n       * PART B: Date-Range Auto-Guard & Native Left-Sidebar Shortcuts (v1.1.0)\n       * ========================================================================= */\n      function readWidgetDates(w) {\n        const sVal = String(w.startInp.value || \"\").trim();\n        const eVal = String(w.endInp.value || \"\").trim();\n        const sp = parseDateText(sVal);\n        const ep = parseDateText(eVal);\n        if (sp) w.templateMeta = sp;\n        else if (ep) w.templateMeta = ep;\n        return { sVal, eVal, sp, ep };\n      }\n\n      function closeActiveDatePopup(w) {\n        leftRail.classList.remove(\"open\");\n        try {\n          if (w) {\n            const vms = w.kind === \"single-range\"\n              ? [findVue2DatePickerVm(w.el)]\n              : [findVue2DatePickerVm(w.startInp), findVue2DatePickerVm(w.endInp)];\n            for (const vm of vms) {\n              if (vm && typeof vm.pickerVisible === \"boolean\") vm.pickerVisible = false;\n              if (vm && typeof vm.handleClose === \"function\") {\n                try { vm.handleClose(); } catch {}\n              }\n            }\n            if (document.activeElement === w.startInp) w.startInp.blur();\n            if (document.activeElement === w.endInp) w.endInp.blur();\n          }\n        } catch {}\n        activePickerPanel = null;\n      }\n\n      function applyWidgetRange(w, startDate, endDate, opts) {\n        const o = opts || {};\n        const sDate = startOfDay(startDate);\n        const eDate = startOfDay(endDate);\n        const meta = w.templateMeta || { sep: \"-\", hasTime: false, hasSeconds: false };\n        const sStr = formatDateLike(sDate, meta, false);\n        const eStr = formatDateLike(eDate, meta, true);\n\n        w.lastAutoAt = Date.now();\n        w.prevStart = sStr;\n        w.prevEnd = eStr;\n\n        let frameworkUpdated = false;\n        if (w.kind === \"single-range\") {\n          const vm2 = findVue2DatePickerVm(w.el);\n          if (vm2) {\n            const sample = Array.isArray(vm2.value) ? vm2.value[0] : null;\n            const v0 = adaptFrameworkDateVal(sample, sDate, sStr);\n            const v1 = adaptFrameworkDateVal(sample, eDate, eStr);\n            try {\n              if (typeof vm2.emitInput === \"function\") vm2.emitInput([v0, v1]);\n              else if (typeof vm2.$emit === \"function\") {\n                vm2.$emit(\"input\", [v0, v1]);\n                vm2.$emit(\"change\", [v0, v1]);\n              }\n              frameworkUpdated = true;\n            } catch {}\n          }\n          if (!frameworkUpdated) {\n            const comp3 = findVue3DatePickerComp(w.el);\n            if (comp3) {\n              const mv = comp3.props && comp3.props.modelValue;\n              const sample = Array.isArray(mv) ? mv[0] : null;\n              const v0 = adaptFrameworkDateVal(sample, sDate, sStr);\n              const v1 = adaptFrameworkDateVal(sample, eDate, eStr);\n              try {\n                comp3.emit(\"update:modelValue\", [v0, v1]);\n                comp3.emit(\"change\", [v0, v1]);\n                frameworkUpdated = true;\n              } catch {}\n            }\n          }\n          if (w.startInp.value !== sStr) setNativeInputValue(w.startInp, sStr);\n          if (w.endInp.value !== eStr) setNativeInputValue(w.endInp, eStr);\n        } else {\n          const vmS = findVue2DatePickerVm(w.startInp);\n          const vmE = findVue2DatePickerVm(w.endInp);\n          if (vmS && typeof vmS.$emit === \"function\") {\n            const v0 = adaptFrameworkDateVal(vmS.value, sDate, sStr);\n            try {\n              if (typeof vmS.emitInput === \"function\") vmS.emitInput(v0);\n              else { vmS.$emit(\"input\", v0); vmS.$emit(\"change\", v0); }\n            } catch {}\n          }\n          if (vmE && typeof vmE.$emit === \"function\") {\n            const v1 = adaptFrameworkDateVal(vmE.value, eDate, eStr);\n            try {\n              if (typeof vmE.emitInput === \"function\") vmE.emitInput(v1);\n              else { vmE.$emit(\"input\", v1); vmE.$emit(\"change\", v1); }\n            } catch {}\n          }\n          if (w.startInp.value !== sStr) setNativeInputValue(w.startInp, sStr);\n          if (w.endInp.value !== eStr) setNativeInputValue(w.endInp, eStr);\n        }\n\n        if (o.closePopup) closeActiveDatePopup(w);\n        if (o.toastText) ui.toast(o.toastText, 2400);\n        if (sidePanelOpen) updateSidePanelRangesInPlace();\n\n        if (o.triggerSearch && autoSearch) {\n          setTimeout(() => {\n            const btn = findPrimarySearchButton(w.el);\n            if (btn) btn.click();\n          }, 90);\n        }\n      }\n\n      function clearWidgetRange(w, opts) {\n        if (!w) return;\n        const o = opts || {};\n        w.lastAutoAt = Date.now();\n        w.prevStart = \"\";\n        w.prevEnd = \"\";\n\n        if (w.kind === \"single-range\") {\n          const vm2 = findVue2DatePickerVm(w.el);\n          if (vm2) {\n            try {\n              if (vm2.userInput !== undefined) vm2.userInput = null;\n              if (typeof vm2.emitInput === \"function\") vm2.emitInput(null);\n              else if (typeof vm2.$emit === \"function\") {\n                vm2.$emit(\"input\", null);\n                vm2.$emit(\"change\", null);\n              }\n            } catch {}\n          } else {\n            const comp3 = findVue3DatePickerComp(w.el);\n            if (comp3) {\n              try {\n                comp3.emit(\"update:modelValue\", null);\n                comp3.emit(\"change\", null);\n              } catch {}\n            }\n          }\n          setNativeInputValue(w.startInp, \"\");\n          setNativeInputValue(w.endInp, \"\");\n        } else {\n          for (const inp of [w.startInp, w.endInp]) {\n            const vm = findVue2DatePickerVm(inp);\n            if (vm) {\n              try {\n                if (vm.userInput !== undefined) vm.userInput = null;\n                if (typeof vm.emitInput === \"function\") vm.emitInput(\"\");\n                else if (typeof vm.$emit === \"function\") {\n                  vm.$emit(\"input\", \"\");\n                  vm.$emit(\"change\", \"\");\n                }\n              } catch {}\n            }\n            const comp3 = findVue3DatePickerComp(inp);\n            if (comp3) {\n              try {\n                comp3.emit(\"update:modelValue\", \"\");\n                comp3.emit(\"change\", \"\");\n              } catch {}\n            }\n            setNativeInputValue(inp, \"\");\n          }\n        }\n\n        if (o.closePopup) closeActiveDatePopup(w);\n        if (sidePanelOpen) updateSidePanelRangesInPlace();\n        ui.toast(`已清空「${w.label}」开始和结束时间`, 2000);\n      }\n\n      function checkAndGuardWidget(w, opts) {\n        if (!autoGuard || !w) return false;\n        const o = opts || {};\n        if (!o.force && (Date.now() - (w.lastAutoAt || 0)) < 350) return false;\n        if (!document.contains(w.startInp) || !document.contains(w.endInp)) return false;\n\n        const { sVal, eVal, sp, ep } = readWidgetDates(w);\n        const startChanged = sVal !== w.prevStart;\n        const endChanged = eVal !== w.prevEnd;\n\n        if (!sp || !ep) {\n          w.prevStart = sVal;\n          w.prevEnd = eVal;\n          return false;\n        }\n        if (startOfDay(sp.date).getTime() > startOfDay(ep.date).getTime()) {\n          applyWidgetRange(w, ep.date, sp.date, { toastText: `已自动纠正「${w.label}」起止顺序` });\n          return true;\n        }\n        if (!exceedsMaxSpan(sp.date, ep.date, spanMode)) {\n          w.prevStart = sVal;\n          w.prevEnd = eVal;\n          return false;\n        }\n\n        let newStart = sp.date;\n        let newEnd = ep.date;\n        if (startChanged && !endChanged) {\n          newEnd = computeAlignedEnd(sp.date, spanMode, w.allowFuture);\n        } else if (endChanged && !startChanged) {\n          newStart = computeAlignedStart(ep.date, spanMode);\n        } else {\n          newStart = computeAlignedStart(ep.date, spanMode);\n        }\n\n        const sDisp = `${newStart.getFullYear()}-${pad2(newStart.getMonth() + 1)}-${pad2(newStart.getDate())}`;\n        const eDisp = `${newEnd.getFullYear()}-${pad2(newEnd.getMonth() + 1)}-${pad2(newEnd.getDate())}`;\n        applyWidgetRange(w, newStart, newEnd, {\n          toastText: `已自动将「${w.label}」对齐至 3 个月内（${sDisp} ~ ${eDisp}）`\n        });\n        return true;\n      }\n\n      function runQuickAction(w, act, opts) {\n        if (!w) return;\n        if (act === \"clear\") {\n          clearWidgetRange(w, opts);\n          return;\n        }\n        const today = startOfDay(new Date());\n        const stepDays = spanMode === \"90d\" ? 90 : 89;\n        const { sp, ep } = readWidgetDates(w);\n        let newStart = null;\n        let newEnd = null;\n        let actName = \"\";\n\n        if (act === \"7d\") {\n          newEnd = today; newStart = addDays(today, -6); actName = \"近 7 天\";\n        } else if (act === \"1m\") {\n          newEnd = today; newStart = addDays(today, -29); actName = \"近 1 个月\";\n        } else if (act === \"3m\") {\n          if (w.allowFuture && sp && startOfDay(sp.date).getTime() > today.getTime()) {\n            newStart = today; newEnd = computeAlignedEnd(today, spanMode, true);\n          } else {\n            newEnd = today; newStart = computeAlignedStart(today, spanMode);\n          }\n          actName = \"近 3 个月\";\n        } else if (act === \"prev3m\") {\n          if (sp && ep) {\n            newEnd = addDays(startOfDay(sp.date), -1); newStart = computeAlignedStart(newEnd, spanMode);\n          } else {\n            newEnd = addDays(today, -(stepDays + 1)); newStart = computeAlignedStart(newEnd, spanMode);\n          }\n          actName = \"前移 3 个月\";\n        } else if (act === \"next3m\") {\n          if (sp && ep) {\n            newStart = addDays(startOfDay(ep.date), 1);\n            newEnd = computeAlignedEnd(newStart, spanMode, w.allowFuture);\n            if (!w.allowFuture && newStart.getTime() > today.getTime()) {\n              newEnd = today; newStart = computeAlignedStart(today, spanMode);\n            }\n          } else {\n            newEnd = today; newStart = computeAlignedStart(today, spanMode);\n          }\n          actName = \"后移 3 个月\";\n        }\n\n        if (!newStart || !newEnd) return;\n        const sDisp = `${newStart.getFullYear()}-${pad2(newStart.getMonth() + 1)}-${pad2(newStart.getDate())}`;\n        const eDisp = `${newEnd.getFullYear()}-${pad2(newEnd.getMonth() + 1)}-${pad2(newEnd.getDate())}`;\n        applyWidgetRange(w, newStart, newEnd, {\n          triggerSearch: true,\n          closePopup: Boolean(opts && opts.closePopup),\n          toastText: `「${w.label}」${actName}：${sDisp} ~ ${eDisp}${autoSearch ? \"（已自动查询）\" : \"\"}`\n        });\n      }\n\n      function findVisibleCalendarPopup() {\n        const panels = document.querySelectorAll(\n          \".el-picker-panel.el-date-picker, .el-picker-panel.el-date-range-picker, .ant-picker-dropdown:not(.ant-picker-dropdown-hidden)\"\n        );\n        let best = null;\n        let bestDist = Infinity;\n        const anchorRect = activeWidget && isElementVisible(activeWidget.el)\n          ? activeWidget.el.getBoundingClientRect()\n          : null;\n\n        for (const p of panels) {\n          if (p.closest && p.closest(\"#dfm-platform-root\")) continue;\n          if (!isElementVisible(p)) continue;\n          const r = p.getBoundingClientRect();\n          if (r.width < 180 || r.height < 140) continue;\n          if (!anchorRect) return p;\n          const dist = Math.hypot(r.left - anchorRect.left, r.top - anchorRect.bottom);\n          if (dist < bestDist) { bestDist = dist; best = p; }\n        }\n        return best;\n      }\n\n      function removeInjectedSidebarGroups() {\n        document.querySelectorAll(\".dfmp-dg-el-group[data-dfmp-injected='1']\").forEach((el) => el.remove());\n      }\n\n      function syncCalendarLeftShortcuts() {\n        if (!showLeftShortcuts || !activeWidget) {\n          leftRail.classList.remove(\"open\");\n          return;\n        }\n        const panel = findVisibleCalendarPopup();\n        if (!panel) {\n          activePickerPanel = null;\n          leftRail.classList.remove(\"open\");\n          return;\n        }\n        activePickerPanel = panel;\n\n        const sidebar = panel.querySelector(\".el-picker-panel__sidebar\");\n        if (sidebar) {\n          leftRail.classList.remove(\"open\");\n          let grp = sidebar.querySelector(\".dfmp-dg-el-group[data-dfmp-injected='1']\");\n          if (!grp) {\n            grp = document.createElement(\"div\");\n            grp.className = \"dfmp-dg-el-group\";\n            grp.setAttribute(\"data-dfmp-injected\", \"1\");\n            grp.innerHTML = buildShortcutsGroupHtml();\n            grp.addEventListener(\"mousedown\", (e) => e.preventDefault());\n            grp.addEventListener(\"click\", (e) => {\n              const btn = e.target.closest && e.target.closest(\"[data-dg-act]\");\n              if (!btn || !activeWidget) return;\n              e.stopPropagation();\n              runQuickAction(activeWidget, btn.getAttribute(\"data-dg-act\"), { closePopup: true });\n            });\n            sidebar.appendChild(grp);\n          }\n          return;\n        }\n\n        const pr = panel.getBoundingClientRect();\n        const railW = 108;\n        const left = pr.left >= railW + 4 ? (pr.left - railW + 1) : (pr.right - 1);\n        leftRail.style.left = `${Math.max(4, left).toFixed(1)}px`;\n        leftRail.style.top = `${Math.max(4, pr.top).toFixed(1)}px`;\n        leftRail.style.minHeight = `${Math.min(260, Math.round(pr.height))}px`;\n        leftRail.style.borderRadius = pr.left >= railW + 4 ? \"4px 0 0 4px\" : \"0 4px 4px 0\";\n        leftRail.classList.add(\"open\");\n      }\n\n      function schedulePickerSync() {\n        clearTimeout(pickerSyncTimer);\n        pickerSyncTimer = setTimeout(() => syncCalendarLeftShortcuts(), 45);\n      }\n\n      function registerWidget(el, startInp, endInp, kind) {\n        if (!el || !startInp || !endInp || startInp === endInp) return;\n        if (el.closest && el.closest(\"#dfm-platform-root, .dfmp-berp-shell\")) return;\n        if (tracked.has(el)) return;\n\n        const label = readFieldLabel(el);\n        const allowFuture = /交期|交付|计划|预计|排期|delivery/i.test(label);\n        const w = {\n          el, startInp, endInp, kind, label, allowFuture,\n          prevStart: String(startInp.value || \"\").trim(),\n          prevEnd: String(endInp.value || \"\").trim(),\n          lastAutoAt: 0,\n          templateMeta: parseDateText(startInp.value) || parseDateText(endInp.value) || null,\n          _handlers: []\n        };\n\n        const bind = (target, evt, fn, cap) => {\n          target.addEventListener(evt, fn, !!cap);\n          w._handlers.push([target, evt, fn, !!cap]);\n        };\n        const onTriggerGuard = () => setTimeout(() => checkAndGuardWidget(w), 30);\n        const onUserActivateDate = () => {\n          activeWidget = w;\n          schedulePickerSync();\n          setTimeout(syncCalendarLeftShortcuts, 140);\n        };\n\n        bind(startInp, \"change\", onTriggerGuard, false);\n        bind(endInp, \"change\", onTriggerGuard, false);\n        bind(startInp, \"blur\", () => { onTriggerGuard(); setTimeout(syncCalendarLeftShortcuts, 160); }, false);\n        bind(endInp, \"blur\", () => { onTriggerGuard(); setTimeout(syncCalendarLeftShortcuts, 160); }, false);\n        bind(startInp, \"focus\", onUserActivateDate, false);\n        bind(endInp, \"focus\", onUserActivateDate, false);\n        bind(startInp, \"mousedown\", onUserActivateDate, false);\n        bind(endInp, \"mousedown\", onUserActivateDate, false);\n\n        tracked.set(el, w);\n      }\n\n      function discoverDateRanges(forceRenderPanel) {\n        let changed = false;\n        for (const [el, w] of Array.from(tracked.entries())) {\n          if (!document.contains(el) || !document.contains(w.startInp) || !document.contains(w.endInp)) {\n            for (const [t, ev, fn, cap] of w._handlers) t.removeEventListener(ev, fn, cap);\n            tracked.delete(el);\n            changed = true;\n            if (activeWidget === w) {\n              activeWidget = null;\n              leftRail.classList.remove(\"open\");\n            }\n          }\n        }\n\n        const claimedInputs = new Set();\n        for (const w of tracked.values()) {\n          claimedInputs.add(w.startInp);\n          claimedInputs.add(w.endInp);\n        }\n\n        const rangeHosts = document.querySelectorAll(\n          \".el-date-editor.el-range-editor, .el-range-editor, .ant-picker-range, .ant-calendar-range-picker\"\n        );\n        for (const host of rangeHosts) {\n          if (host.closest && host.closest(\"#dfm-platform-root, .dfmp-berp-shell\")) continue;\n          const inputs = Array.from(host.querySelectorAll(\"input\")).filter((i) => !i.disabled && i.type !== \"hidden\");\n          if (inputs.length >= 2) {\n            claimedInputs.add(inputs[0]);\n            claimedInputs.add(inputs[1]);\n            if (!tracked.has(host)) {\n              registerWidget(host, inputs[0], inputs[1], \"single-range\");\n              changed = true;\n            }\n          }\n        }\n\n        const formItems = document.querySelectorAll(\".el-form-item, .ant-form-item, [class*='form-item']\");\n        for (const fi of formItems) {\n          if (fi.closest && fi.closest(\"#dfm-platform-root, .dfmp-berp-shell\")) continue;\n          const inputs = Array.from(fi.querySelectorAll(\"input\")).filter(\n            (i) => !claimedInputs.has(i) && !i.disabled && i.type !== \"hidden\" && looksLikeDateInput(i)\n          );\n          if (inputs.length === 2) {\n            const box = fi.querySelector(\".el-form-item__content, .ant-form-item-control\") || fi;\n            claimedInputs.add(inputs[0]);\n            claimedInputs.add(inputs[1]);\n            if (!tracked.has(box)) {\n              registerWidget(box, inputs[0], inputs[1], \"dual-input\");\n              changed = true;\n            }\n          }\n        }\n\n        if (changed) updateDockState();\n        if (sidePanelOpen) {\n          if (changed || forceRenderPanel) renderSidePanelContent();\n          else updateSidePanelRangesInPlace();\n        }\n      }\n\n      function scheduleScanAll() {\n        if (scanTimer) return;\n        scanTimer = setTimeout(() => {\n          scanTimer = 0;\n          discoverDateRanges();\n          scanOrderDetailPage();\n        }, 220);\n      }\n\n      function onDocClickCapture(e) {\n        if (activePickerPanel && leftRail.classList.contains(\"open\")) {\n          setTimeout(syncCalendarLeftShortcuts, 120);\n        }\n        if (!autoGuard || tracked.size === 0) return;\n        const btn = e.target && e.target.closest && e.target.closest(\"button, .el-button, .ant-btn\");\n        if (!btn) return;\n        if (btn.closest && btn.closest(\"#dfm-platform-root, .dfmp-berp-shell\")) return;\n        const txt = (btn.textContent || \"\").replace(/\\s+/g, \"\").trim();\n        if (!/^(查询|搜索|检索)$/.test(txt)) return;\n        for (const w of tracked.values()) {\n          checkAndGuardWidget(w, { force: true });\n        }\n      }\n\n      /* ===== Side Panel UI (Zero-Flicker In-Place Updates) ===== */\n      function updateSidePanelRangesInPlace() {\n        if (!sideBodyRef || !Array.isArray(sideRenderedListRef)) return;\n        for (let idx = 0; idx < sideRenderedListRef.length; idx++) {\n          const w = sideRenderedListRef[idx];\n          const span = sideBodyRef.querySelector(`.dfmp-dg-field-item[data-widx=\"${idx}\"] .dfmp-dg-field-range`);\n          if (!span || !w) continue;\n          const { sVal, eVal } = readWidgetDates(w);\n          const nextTxt = (sVal || eVal) ? `${sVal || \"?\"} ~ ${eVal || \"?\"}` : \"已清空\";\n          if (span.textContent !== nextTxt) span.textContent = nextTxt;\n        }\n      }\n\n      function renderSidePanelContent() {\n        if (!sideBodyRef) return;\n        const list = Array.from(tracked.values());\n        sideRenderedListRef = list;\n        const fieldsHtml = list.length\n          ? list.map((w, idx) => {\n              const { sVal, eVal } = readWidgetDates(w);\n              const rangeStr = (sVal || eVal) ? `${sVal || \"?\"} ~ ${eVal || \"?\"}` : \"已清空\";\n              return `\n                <div class=\"dfmp-dg-field-item\" data-widx=\"${idx}\">\n                  <div class=\"dfmp-dg-field-head\">\n                    <span class=\"dfmp-dg-field-name\">${esc(w.label)}${w.allowFuture ? \"（可查未来）\" : \"\"}</span>\n                    <span class=\"dfmp-dg-field-range\">${esc(rangeStr)}</span>\n                  </div>\n                  <div class=\"dfmp-dg-field-ops\">\n                    <button class=\"dfmp-dg-btn\" data-pidx=\"${idx}\" data-pact=\"prev3m\">${B_ICONS.prev}<span>上3月</span></button>\n                    <button class=\"dfmp-dg-btn\" data-pidx=\"${idx}\" data-pact=\"7d\">近7天</button>\n                    <button class=\"dfmp-dg-btn\" data-pidx=\"${idx}\" data-pact=\"1m\">近1月</button>\n                    <button class=\"dfmp-dg-btn is-primary\" data-pidx=\"${idx}\" data-pact=\"3m\">近3月</button>\n                    <button class=\"dfmp-dg-btn\" data-pidx=\"${idx}\" data-pact=\"next3m\"><span>下3月</span>${B_ICONS.next}</button>\n                    <button class=\"dfmp-dg-btn is-danger\" data-pidx=\"${idx}\" data-pact=\"clear\" title=\"同时清空开始和结束时间\">${B_ICONS.clear}<span>清除</span></button>\n                  </div>\n                </div>\n              `;\n            }).join(\"\")\n          : `<div class=\"dfmp-dg-sub\">当前页面未检测到日期范围筛选框。</div>`;\n\n        sideBodyRef.innerHTML = `\n          <div class=\"dfmp-dg-panel\">\n            <div class=\"dfmp-dg-card\">\n              <div class=\"dfmp-dg-card-title\">\n                <span>订单详情页分层优化</span>\n                <span style=\"font-size:11px;font-weight:500;color:#909399;\">v2.2.0</span>\n              </div>\n              <label class=\"dfmp-dg-row\" style=\"cursor:pointer;\">\n                <span>启用三层视图（功能区 / 详情区 / 次要折叠）</span>\n                <input type=\"checkbox\" id=\"dfmp-dgp-order-ui\" ${orderRedesignOn ? \"checked\" : \"\"} />\n              </label>\n              <div class=\"dfmp-dg-sub\">${currentOrderContainer ? \"当前页已识别订单详情表，已自动分层展示。\" : (lastOrderDiag ? esc(lastOrderDiag) : \"打开 SMT 订单详情页后将自动分层重构（点下方「重新扫描」可查看诊断）。\")}</div>\n            </div>\n            <div class=\"dfmp-dg-card\">\n              <div class=\"dfmp-dg-card-title\">搜索日期防呆与快捷翻窗</div>\n              <label class=\"dfmp-dg-row\" style=\"cursor:pointer;\">\n                <span>超 3 个月自动对齐另一边</span>\n                <input type=\"checkbox\" id=\"dfmp-dgp-guard\" ${autoGuard ? \"checked\" : \"\"} />\n              </label>\n              <label class=\"dfmp-dg-row\" style=\"cursor:pointer;\">\n                <span>翻窗 / 预设后自动点「查询」</span>\n                <input type=\"checkbox\" id=\"dfmp-dgp-autosearch\" ${autoSearch ? \"checked\" : \"\"} />\n              </label>\n              <label class=\"dfmp-dg-row\" style=\"cursor:pointer;\">\n                <span>点击日期框时在日历左侧显示快捷项</span>\n                <input type=\"checkbox\" id=\"dfmp-dgp-left\" ${showLeftShortcuts ? \"checked\" : \"\"} />\n              </label>\n              <div class=\"dfmp-dg-row\">\n                <span>最大对齐跨度</span>\n                <select class=\"dfmp-dg-select\" id=\"dfmp-dgp-span\">\n                  <option value=\"89d\" ${spanMode === \"89d\" ? \"selected\" : \"\"}>89 天（最稳妥）</option>\n                  <option value=\"90d\" ${spanMode === \"90d\" ? \"selected\" : \"\"}>90 天</option>\n                  <option value=\"3months\" ${spanMode === \"3months\" ? \"selected\" : \"\"}>3 个自然月</option>\n                </select>\n              </div>\n            </div>\n            <div class=\"dfmp-dg-card\">\n              <div class=\"dfmp-dg-card-title\">\n                <span>当前页已识别日期框 (${list.length})</span>\n                <button class=\"dfmp-dg-btn\" id=\"dfmp-dgp-rescan\">重新扫描</button>\n              </div>\n              ${fieldsHtml}\n            </div>\n          </div>\n        `;\n\n        const cOrder = sideBodyRef.querySelector(\"#dfmp-dgp-order-ui\");\n        const cGuard = sideBodyRef.querySelector(\"#dfmp-dgp-guard\");\n        const cAutoS = sideBodyRef.querySelector(\"#dfmp-dgp-autosearch\");\n        const cLeft = sideBodyRef.querySelector(\"#dfmp-dgp-left\");\n        const sSpan = sideBodyRef.querySelector(\"#dfmp-dgp-span\");\n        const bRescan = sideBodyRef.querySelector(\"#dfmp-dgp-rescan\");\n\n        if (cOrder) cOrder.onchange = () => {\n          orderRedesignOn = !!cOrder.checked;\n          storage.set(\"orderRedesignOn\", orderRedesignOn);\n          if (orderRedesignOn) scanOrderDetailPage();\n          else unmountOrderRedesign();\n          updateDockState();\n        };\n        if (cGuard) cGuard.onchange = () => {\n          autoGuard = !!cGuard.checked;\n          storage.set(\"autoGuard\", autoGuard);\n          updateDockState();\n        };\n        if (cAutoS) cAutoS.onchange = () => {\n          autoSearch = !!cAutoS.checked;\n          storage.set(\"autoSearch\", autoSearch);\n        };\n        if (cLeft) cLeft.onchange = () => {\n          showLeftShortcuts = !!cLeft.checked;\n          storage.set(\"showLeftShortcuts\", showLeftShortcuts);\n          if (!showLeftShortcuts) {\n            leftRail.classList.remove(\"open\");\n            removeInjectedSidebarGroups();\n          }\n        };\n        if (sSpan) sSpan.onchange = () => {\n          spanMode = sSpan.value;\n          storage.set(\"spanMode\", spanMode);\n        };\n        if (bRescan) bRescan.onclick = () => {\n          discoverDateRanges(true);\n          scanOrderDetailPage();\n          if (!currentOrderContainer) {\n            lastOrderDiag = diagnoseOrderDom();\n            renderSidePanelContent();\n          }\n          ui.toast(`已扫描(v2.2.0)：日期框 ${tracked.size} 个${currentOrderContainer ? \" · 已识别订单详情表\" : \" · 未命中详情区\"}`, 2200);\n        };\n        sideBodyRef.querySelectorAll(\"[data-pact]\").forEach((btn) => {\n          btn.addEventListener(\"click\", () => {\n            const idx = Number(btn.getAttribute(\"data-pidx\"));\n            const act = btn.getAttribute(\"data-pact\");\n            if (list[idx]) runQuickAction(list[idx], act, { closePopup: true });\n          });\n        });\n      }\n\n      function toggleSidePanel() {\n        if (sidePanelOpen) {\n          ui.closeSidePanel();\n          return;\n        }\n        discoverDateRanges();\n        scanOrderDetailPage();\n        sidePanelOpen = true;\n        updateDockState();\n        sideBodyRef = document.createElement(\"div\");\n        renderSidePanelContent();\n        ui.openSidePanel({\n          title: \"更好的ERP\",\n          badge: currentOrderContainer ? \"订单分层中\" : `${tracked.size} 个日期框`,\n          contentEl: sideBodyRef,\n          width: 356,\n          onClose() {\n            sidePanelOpen = false;\n            sideBodyRef = null;\n            updateDockState();\n          }\n        });\n      }\n\n      /* ===== Observers & Lifecycle (Strictly Ignores Own UI & Injected Nodes!) ===== */\n      document.addEventListener(\"click\", onDocClickCapture, true);\n      const onScrollOrResize = () => {\n        if (activePickerPanel) syncCalendarLeftShortcuts();\n      };\n      window.addEventListener(\"scroll\", onScrollOrResize, true);\n      window.addEventListener(\"resize\", onScrollOrResize);\n      window.addEventListener(\"hashchange\", scheduleScanAll);\n\n      const mo = new MutationObserver((records) => {\n        let shouldScan = false;\n        let shouldSyncPopup = false;\n        for (let i = 0; i < records.length; i++) {\n          const t = records[i].target;\n          if (!t) continue;\n          if (t.id === \"dfm-platform-root\" || (t.closest && t.closest(\"#dfm-platform-root\"))) continue;\n          if (t.classList && t.classList.contains(\"dfmp-berp-shell\")) continue;\n          if (t.closest && t.closest(\".dfmp-berp-shell, .dfmp-dg-el-group\")) continue;\n          if (t.classList && (t.classList.contains(\"el-picker-panel\") || t.classList.contains(\"ant-picker-dropdown\"))) {\n            shouldSyncPopup = true;\n            continue;\n          }\n          if (t.closest && t.closest(\".el-picker-panel, .ant-picker-dropdown\")) {\n            shouldSyncPopup = true;\n            continue;\n          }\n          shouldScan = true;\n          if (activeWidget) shouldSyncPopup = true;\n        }\n        if (shouldScan) scheduleScanAll();\n        if (shouldSyncPopup && activeWidget) schedulePickerSync();\n      });\n      if (document.body) {\n        mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: [\"style\", \"class\"] });\n      }\n\n      pollTimer = setInterval(() => {\n        if (orderRedesignOn) scanOrderDetailPage();\n        if (tracked.size > 0) {\n          if (autoGuard) {\n            for (const w of tracked.values()) checkAndGuardWidget(w);\n          }\n          if (sidePanelOpen) updateSidePanelRangesInPlace();\n          if (activeWidget && showLeftShortcuts) {\n            const vis = findVisibleCalendarPopup();\n            if (vis && vis !== activePickerPanel) syncCalendarLeftShortcuts();\n            else if (!vis && (activePickerPanel || leftRail.classList.contains(\"open\"))) {\n              activePickerPanel = null;\n              leftRail.classList.remove(\"open\");\n            }\n          }\n        }\n      }, 240);\n\n      discoverDateRanges();\n      scanOrderDetailPage();\n\n      return {\n        isActive: () => autoGuard || orderRedesignOn || sidePanelOpen,\n        toggle: () => toggleSidePanel(),\n        rescan: () => { discoverDateRanges(true); scanOrderDetailPage(); },\n        getTrackedCount: () => tracked.size,\n        hasOrderShell: () => Boolean(orderShellEl && document.contains(orderShellEl)),\n        destroy() {\n          clearTimeout(scanTimer);\n          clearTimeout(pickerSyncTimer);\n          if (pollTimer) { clearInterval(pollTimer); pollTimer = 0; }\n          mo.disconnect();\n          document.removeEventListener(\"click\", onDocClickCapture, true);\n          window.removeEventListener(\"scroll\", onScrollOrResize, true);\n          window.removeEventListener(\"resize\", onScrollOrResize);\n          window.removeEventListener(\"hashchange\", scheduleScanAll);\n          for (const w of tracked.values()) {\n            for (const [t, ev, fn, cap] of w._handlers) t.removeEventListener(ev, fn, cap);\n          }\n          tracked.clear();\n          unmountOrderRedesign();\n          removeInjectedSidebarGroups();\n          if (sidePanelOpen) ui.closeSidePanel();\n          leftRail.remove();\n        }\n      };\n    }\n  };\n\n  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === \"function\") {\n    global.DFMPlatform.definePlugin(betterErpPlugin);\n  } else if (global.DFMPlatform && typeof global.DFMPlatform.registerModule === \"function\") {\n    global.DFMPlatform.registerModule(betterErpPlugin);\n  } else {\n    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];\n    global.__DFM_PENDING_MODULES__.push(betterErpPlugin);\n  }\n})(window);\n"};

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

  const CORE_VERSION = "2.2.7";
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
            } else if (topic === "/engine/loadData") {
              const rawWeb = Array.isArray(payload) ? payload[0] : (typeof payload === "string" ? payload : null);
              if (typeof rawWeb === "string" && rawWeb.length > 0) {
                self.captured.webText = rawWeb;
                self.emitter.emit("data:web", { length: rawWeb.length });
              }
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
      const isErpAppUrl = /jlcerp\.com|engineering\/smt|smtEngineering|erp_date_guard_sandbox|better_erp_sandbox/i.test(location.href);
      const mount = () => {
        if (this._uiReady) return;
        if (!document.body) return;
        const isLargeEnough = (window.innerWidth || 0) >= 420 && (window.innerHeight || 0) >= 240;
        if (!isDfmUrl && !(isErpAppUrl && isLargeEnough) && !this.bridge.engineReady && !document.getElementById("smt-engine-canvas") && !global._MSG_BUS_) {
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
