/**
 * SMT DFM Platform Module: BOM LCSC C-Code Click-to-Copy & Double-Click-to-Open (v1.0.0 · SDK v1)
 * - Single-click any C-code (e.g. C1525, C2906291) in the BOM table -> copies to clipboard
 * - Double-click any C-code -> opens the corresponding LCSC Mall product page in a new tab
 * - 100% React virtual-scroll safe: never mutates child text nodes inside ERP table cells!
 * - Zero Emoji, hand-drawn SVG icon, custom Emerald Circuit 3D Trophy Pedestal
 */
(function (global) {
  "use strict";

  const LCSC_RE = /^C\d{2,}$/i;

  async function copyTextReliable(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function extractCodeFromCell(el) {
    if (!el || !el.textContent) return "";
    if (el.closest && (el.closest("#dfm-platform-root") || el.closest(".lcsc-code-chip"))) return "";
    const txt = el.textContent.trim();
    if (!LCSC_RE.test(txt)) return "";
    const norm = txt.toUpperCase();
    return norm === "C00000" ? "" : norm;
  }

  const pluginSpec = {
    apiVersion: 1,
    id: "bom-lcsc",
    name: "BOM C编号快查",
    shortName: "C编号",
    version: "1.0.0",
    category: "BOM 效率",
    author: "SMT DFM Team",
    shortcut: "",
    defaultEnabled: true,
    description: "自动识别 BOM 表中的立创商城 C 编号：单击静默复制编号到剪贴板，双击直接跳转立创商城对应器件详情页。",
    highlights: [
      "BOM 表格内任意 C 编号单击即复制，带绿色反馈与提示，不误跳网页",
      "双击 C 编号直达立创商城对应器件页（so.szlcsc.com）",
      "零侵入兼容 ERP 虚拟滚动表格，不破坏 React 节点与原表排版"
    ],
    usage: [
      "1. 安装启用后自动生效（点击悬浮条图标可临时开关增强模式）",
      "2. 在 BOM 表格中单击 C 编号复制，双击打开立创商城器件页"
    ],
    tags: ["BOM", "C编号", "单击复制", "立创商城"],
    // Hand-drawn SVG: Chip / Barcode + External Link (ZERO Emoji!)
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="14" height="14" rx="2"></rect><path d="M10.5 9.5a2.5 2.5 0 1 0 0 5"></path><path d="M15 9l6-6"></path><polyline points="16 3 21 3 21 8"></polyline></svg>`,

    // Custom 3D Trophy Showcase Pedestal (Emerald PCB Circuit!)
    pedestal: {
      preset: "gallery-white",
      depth: 46,
      thickness: 38,
      plaqueText: "LCSC BOM",
      pattern: "circuit"
    },

    mount(ctx) {
      let enabled = ctx.storage.get("active", true) !== false;
      let clickTimer = 0;
      let scanTimer = 0;

      function clearDecorations() {
        for (const el of document.querySelectorAll(".dfmp-lcsc-cell")) {
          el.classList.remove("dfmp-lcsc-cell", "dfmp-lcsc-copied");
          el.removeAttribute("data-dfmp-lcsc");
        }
      }

      function scanBomCells() {
        if (!enabled) return;
        const cells = document.querySelectorAll(
          '[class*="dfm_table_body_td"], table td, [role="gridcell"]'
        );
        for (const cell of cells) {
          // Only decorate leaf/simple cells without nested inputs/selects to keep React DOM 100% safe
          if (cell.querySelector("input, select, button, .lcsc-code-chip")) continue;
          const code = extractCodeFromCell(cell);
          if (code) {
            if (cell.getAttribute("data-dfmp-lcsc") !== code) {
              cell.setAttribute("data-dfmp-lcsc", code);
              cell.classList.add("dfmp-lcsc-cell");
              cell.title = `单击复制 ${code} · 双击跳转立创商城器件页`;
            }
          } else if (cell.classList.contains("dfmp-lcsc-cell")) {
            cell.classList.remove("dfmp-lcsc-cell", "dfmp-lcsc-copied");
            cell.removeAttribute("data-dfmp-lcsc");
          }
        }
      }

      function scheduleScan() {
        if (!enabled || scanTimer) return;
        scanTimer = setTimeout(() => {
          scanTimer = 0;
          scanBomCells();
        }, 160);
      }

      function resolveTargetCell(target) {
        if (!target || typeof target.closest !== "function") return null;
        if (target.closest("#dfm-platform-root") || target.closest(".lcsc-code-chip")) return null;
        const decorated = target.closest(".dfmp-lcsc-cell[data-dfmp-lcsc]");
        if (decorated) {
          const code = extractCodeFromCell(decorated);
          return code ? { el: decorated, code } : null;
        }
        const td = target.closest('[class*="dfm_table_body_td"], td, [role="gridcell"]');
        if (td && !td.querySelector("input, select, button, .lcsc-code-chip")) {
          const code = extractCodeFromCell(td);
          if (code) return { el: td, code };
        }
        return null;
      }

      function onDocClick(e) {
        if (!enabled || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const hit = resolveTargetCell(e.target);
        if (!hit) return;
        e.stopPropagation();
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => {
          clickTimer = 0;
          hit.el.classList.add("dfmp-lcsc-copied");
          ctx.ui.toast(`已复制 ${hit.code}（双击跳转立创商城）`, 2200);
          copyTextReliable(hit.code).catch(() => {});
          setTimeout(() => hit.el.classList.remove("dfmp-lcsc-copied"), 950);
        }, 220);
      }

      function onDocDblClick(e) {
        if (!enabled) return;
        const hit = resolveTargetCell(e.target);
        if (!hit) return;
        e.stopPropagation();
        e.preventDefault();
        clearTimeout(clickTimer);
        clickTimer = 0;
        const url = `https://so.szlcsc.com/global.html?k=${encodeURIComponent(hit.code)}`;
        window.open(url, "_blank", "noopener,noreferrer");
        ctx.ui.toast(`正在立创商城打开 ${hit.code}`, 2200);
      }

      document.addEventListener("click", onDocClick, true);
      document.addEventListener("dblclick", onDocDblClick, true);

      const mo = new MutationObserver(() => scheduleScan());
      if (document.body) {
        mo.observe(document.body, { childList: true, subtree: true });
      }

      ctx.onDispose(() => {
        clearTimeout(clickTimer);
        clearTimeout(scanTimer);
        document.removeEventListener("click", onDocClick, true);
        document.removeEventListener("dblclick", onDocDblClick, true);
        mo.disconnect();
        clearDecorations();
      });

      function setEnabledState(next) {
        enabled = Boolean(next);
        ctx.storage.set("active", enabled);
        ctx.ui.setButtonActive(enabled);
        if (enabled) {
          scanBomCells();
          ctx.ui.toast("已开启 BOM C编号快捷复制/跳转（单击复制 · 双击跳立创商城）");
        } else {
          clearDecorations();
          ctx.ui.toast("已暂停 BOM C编号快捷增强");
        }
      }

      ctx.ui.setButtonActive(enabled);
      if (enabled) scheduleScan();

      return {
        isActive: () => enabled,
        activate: () => setEnabledState(true),
        deactivate: () => setEnabledState(false),
        toggle: () => setEnabledState(!enabled)
      };
    }
  };

  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === "function") {
    global.DFMPlatform.definePlugin(pluginSpec);
  } else {
    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];
    global.__DFM_PENDING_MODULES__.push(pluginSpec);
  }
})(window);
