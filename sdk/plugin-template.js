/**
 * SMT DFM Plugin Starter Template (SDK v1)
 * Copy this file to `src/modules/<your-plugin-id>/index.js` and register in `src/marketplace/registry.json`.
 * Rules:
 *   1. Validate your feature in local UI first before publishing to the marketplace.
 *   2. Zero Emoji in any UI — always use hand-drawn inline `<svg>`.
 *   3. Use `--dfmp-*` CSS variables so Light/Dark glass themes stay 100% synced.
 */
(function (global) {
  "use strict";

  const pluginSpec = {
    apiVersion: 1,
    id: "example-tool",
    name: "示例插件模板",
    shortName: "示例",
    version: "1.0.0",
    category: "效率工具",
    author: "Developer",
    shortcut: "",
    description: "标准 SDK v1 插件起步模板，包含自定义 3D 奖杯底座、右侧互斥面板与自动资源回收。",
    highlights: [
      "遵循 DFMPlatform.definePlugin 统一协议，自动校验与热更新",
      "支持自定义插件市场 3D 长方体展示底座材质与纹理",
      "使用 ctx.onDispose / ctx.on 自动清理监听器，零残留"
    ],
    usage: [
      "1. 点击右侧悬浮条图标打开工具面板",
      "2. 在面板中执行操作，点击关闭或再次点击图标收起"
    ],
    tags: ["模板", "SDK v1"],
    // Inline SVG only (24x24, stroke="currentColor", ZERO Emoji!)
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,

    // Custom 3D Trophy Showcase Pedestal (default: minimalist white + black shadow!)
    pedestal: {
      preset: "gallery-white",
      depth: 48,
      thickness: 38,
      plaqueText: "TEMPLATE",
      pattern: "bevel"
    },

    mount(ctx) {
      let active = false;

      function openPanel() {
        const box = document.createElement("div");
        box.style.cssText = "display:flex;flex-direction:column;gap:10px;font-size:12.5px;color:var(--dfmp-ink);";
        box.innerHTML = `
          <div style="padding:10px;border-radius:8px;background:var(--dfmp-surface-2);border:1px solid var(--dfmp-border-light);">
            当前引擎状态：<b>${ctx.bridge.engineReady ? "已连接" : "等待就绪"}</b><br/>
            当前主题：<b>${ctx.ui.getTheme() === "dark" ? "深色玻璃" : "浅色玻璃"}</b>
          </div>
        `;
        ctx.ui.openSidePanel({
          title: pluginSpec.name,
          badge: `v${pluginSpec.version}`,
          contentEl: box,
          width: 340,
          onClose: () => {
            active = false;
            ctx.ui.setButtonActive(false);
          }
        });
      }

      function activate() {
        active = true;
        ctx.ui.setButtonActive(true);
        openPanel();
      }

      function deactivate() {
        active = false;
        ctx.ui.setButtonActive(false);
        ctx.ui.closeSidePanel();
      }

      ctx.ui.onThemeChange(() => {
        if (active) openPanel();
      });

      return {
        isActive: () => active,
        activate,
        deactivate,
        toggle: () => (active ? deactivate() : activate())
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
