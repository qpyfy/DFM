---
description: SMT DFM ERP 插件平台开发规范（本地 UI 优先验证再上架市场 + 全量 SVG 禁 Emoji + ERP 兼容红线）
---

# SMT DFM ERP 插件平台开发规范

## 1. 功能研发与上架流程（先本地 UI 完工，再发布插件市场）

1. **本地 UI 优先完工与验证**：
   - 所有新功能必须先在自己的本地 UI 环境中完成开发、交互打磨与测试验证，确认稳定无误后再封装为插件平台模块（`src/modules/<plugin-id>/index.js`）。
   - 严禁未经本地 UI 验证就将半成品功能直接推送到插件市场。
2. **独立上架插件市场供他人使用**：
   - 功能完成后，在 `src/marketplace/registry.json` 注册或单独升级该插件版本号，运行 `python build.py` 构建并检查语法，最后执行 `python publish_wiki.py --push` 发布至 GitHub Wiki 插件市场（`https://github.com/qpyfy/DFM/wiki`）。
   - 主平台 Core 更新与各功能插件更新始终完全解耦，互不覆盖。

## 2. 图标与视觉规范（严禁 Emoji，全量自绘 SVG）

1. **严禁任何 Emoji 图标**：
   - 所有 UI 按钮、标签、弹窗标题、Tab、列表操作项、提示卡片、Toast 及浏览器扩展 Popup 中**禁止使用任何 Emoji**（如 `🛒`、`📦`、`⚙️`、`✨`、`📋`、`📖`、`🌙`、`☀️`、`★` 等）。
   - 缺少合适图标时，必须使用干净、统一风格的内联 `<svg>` 自行绘制。
2. **统一 SVG 规格**：
   - 使用 `viewBox="0 0 24 24"`、`fill="none"`、`stroke="currentColor"`、`stroke-width="1.8"` 或 `"2"`、`stroke-linecap="round"`、`stroke-linejoin="round"`，确保自动随浅色/深色毛玻璃主题变色。
3. **低存在感与全组件主题同步**：
   - 所有 UI 颜色必须绑定 `--dfmp-*` 主题 CSS 变量，严禁硬编码浅色/深色背景或文字色。
   - 新模块的重型面板统一调用 `ctx.ui.openSidePanel(...)`，快捷条保持精简低干扰。

## 3. ERP 2D / 3D 引擎兼容规范

1. 3D 模式下严禁调用 `/engine/camera/getBBox`，且必须自动关闭 WebGL `openRuler` 并隐藏 2D 覆盖层；切回 2D 时无损恢复。
2. 切 2D 优先点击 ERP 原生 `mode-2d` 按钮以同步 ERP 自身 React 状态；所有 RPC 必须带超时保护。
