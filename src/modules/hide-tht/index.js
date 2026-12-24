/**
 * SMT DFM Platform Module: Hide THT / Through-Hole Components Only (v1.0.0 · SDK v1)
 * - One-click hides ONLY THT / Wave / Manual / DIP plug-in components while keeping SMT visible
 * - Works on JLC ERP (React Context / loadData / engine RPC) and local render_preview.html
 * - Zero Emoji, pure hand-drawn SVG icon, custom Amber Stripes 3D Trophy Pedestal
 */
(function (global) {
  "use strict";

  const pluginSpec = {
    apiVersion: 1,
    id: "hide-tht",
    name: "仅隐藏插件",
    shortName: "藏插件",
    version: "1.0.0",
    category: "视图过滤",
    author: "SMT DFM Team",
    shortcut: "H",
    defaultEnabled: true,
    description: "一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，保留全部 SMT 贴片器件可见，方便专注检查贴片布局与极性。",
    highlights: [
      "精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示",
      "支持快捷键 H 一键快速切换，悬浮条角标实时显示已隐藏插件数量",
      "兼容 3D 与 2D 视图，停用或卸载插件时自动恢复全部被隐藏的插件"
    ],
    usage: [
      "1. 点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件",
      "2. 再次点击或按 H，立即恢复全部插件显示"
    ],
    tags: ["仅隐藏插件", "THT", "SMT专注", "快捷键 H"],
    // Hand-drawn SVG: Through-hole component with diagonal hide slash (ZERO Emoji!)
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="9" rx="2"></rect><line x1="9" y1="13" x2="9" y2="20"></line><line x1="15" y1="13" x2="15" y2="20"></line><line x1="3" y1="3" x2="21" y2="21"></line></svg>`,

    // Custom 3D Trophy Showcase Pedestal (Amber Industrial Stripes!)
    pedestal: {
      preset: "gallery-white",
      depth: 48,
      thickness: 38,
      plaqueText: "THT FILTER",
      pattern: "stripes"
    },

    mount(ctx) {
      let hidingPlugins = false;
      let hiddenIds = [];

      function getLocalCheckbox() {
        const el = document.getElementById("chk-hide-plugin");
        return el && el.type === "checkbox" ? el : null;
      }

      async function applyHide(hide) {
        // 1. Local render_preview.html native sync path
        const localChk = getLocalCheckbox();
        if (localChk) {
          hidingPlugins = Boolean(hide);
          if (localChk.checked !== hidingPlugins) {
            localChk.checked = hidingPlugins;
            if (typeof localChk.onchange === "function") {
              await localChk.onchange();
            } else {
              localChk.dispatchEvent(new Event("change", { bubbles: true }));
            }
          }
          ctx.ui.setButtonActive(hidingPlugins);
          return;
        }

        // 2. JLC ERP 3D/2D Engine path (via SDK bridge.getComponents + setModelsVisible)
        if (hide) {
          const comps = ctx.bridge.getComponents();
          const pluginIds = comps
            .filter((c) => c && c.isPlugin && c.uniqueId)
            .map((c) => c.uniqueId);

          if (pluginIds.length === 0) {
            ctx.ui.toast(
              comps.length === 0
                ? "暂未检测到器件清单，请等待 ERP 3D 模型加载完成后重试"
                : "当前板子未检测到 THT / 插装插件器件（均为 SMT 贴片）"
            );
            hidingPlugins = false;
            ctx.ui.setButtonActive(false);
            ctx.ui.setButtonBadge(0);
            return;
          }

          await ctx.bridge.setModelsVisible(pluginIds, false);
          hiddenIds = pluginIds;
          hidingPlugins = true;
          ctx.ui.setButtonActive(true);
          ctx.ui.setButtonBadge(pluginIds.length);
          ctx.ui.toast(`已仅隐藏 ${pluginIds.length} 个插件器件（保留 SMT 贴片显示）`);
        } else {
          const toRestore = hiddenIds.slice();
          if (toRestore.length === 0) {
            const comps = ctx.bridge.getComponents();
            for (const c of comps) {
              if (c && c.isPlugin && c.uniqueId) toRestore.push(c.uniqueId);
            }
          }
          if (toRestore.length > 0) {
            await ctx.bridge.setModelsVisible(toRestore, true);
          }
          hiddenIds = [];
          hidingPlugins = false;
          ctx.ui.setButtonActive(false);
          ctx.ui.setButtonBadge(0);
          ctx.ui.toast(toRestore.length > 0 ? `已恢复显示 ${toRestore.length} 个插件器件` : "已恢复全部器件显示");
        }
      }

      // If ERP reloads board data while hide-tht is active, re-apply automatically
      ctx.on("data:web", () => {
        if (hidingPlugins) {
          setTimeout(() => applyHide(true), 600);
        }
      });

      // Cleanup: restore hidden THT components if plugin is disabled or uninstalled
      ctx.onDispose(() => {
        if (hidingPlugins && hiddenIds.length > 0) {
          ctx.bridge.setModelsVisible(hiddenIds, true).catch(() => {});
        }
        hidingPlugins = false;
        hiddenIds = [];
      });

      return {
        isActive: () => hidingPlugins,
        activate: () => applyHide(true),
        deactivate: () => applyHide(false),
        toggle: () => applyHide(!hidingPlugins)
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
