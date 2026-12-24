# SMT DFM 插件开发规范与统一接口文档（SDK v1）

本文档为所有第三方及团队开发者提供**统一的插件制作接口规划**、**3D 奖杯底座（Pedestal）自定义接口**以及**上架 GitHub Wiki 插件市场的标准流程**。

---

## 1. 开发红线（必须遵守）

1. **先本地 UI 完工验证，再上架插件市场**：新功能必须先在本地预览环境完整联调验证通过，再封装为独立插件上架，严禁将半成品推入市场。
2. **严禁使用任何 Emoji 作为图标**：`icon` 与插件内所有按钮/徽标必须使用手绘内联 `<svg>`（`viewBox="0 0 24 24"`、`fill="none"`、`stroke="currentColor"`、`stroke-width="1.8"~"2"`）。
3. **主题 100% 同步**：插件注入的所有 DOM 必须挂载在 `ctx.ui.root` 内，配色全部使用平台 CSS 变量（`--dfmp-glass-strong` / `--dfmp-surface` / `--dfmp-ink` / `--dfmp-ink-2` / `--dfmp-accent` 等），确保浅色/深色毛玻璃主题切换实时同步。
4. **ERP 2D / 3D 引擎安全红线**：
   - 3D 模式下严禁调用 `/engine/camera/getBBox`，否则 `smt-gl-engine.js` 会抛出未捕获 `!camera.is2D()` 异常。
   - 监听 `ctx.on("camera:mode", ({ is2D }) => ...)`，切至 3D 时立即暂停 2D 浮层与标尺。
   - 不要修改或删除 React 虚拟滚动表格内部文本节点，DOM 增强应使用事件委托 + class/data 属性。
5. **与主平台彻底解耦**：每个插件独立维护版本号与更新日志，主平台升级不会覆盖或重置用户已装插件。

---

## 2. 统一插件制作入口：`DFMPlatform.definePlugin(spec)`

所有插件统一封装在 IIFE 中，通过 `DFMPlatform.definePlugin(spec)` 注册（兼容主平台尚未初始化时的自动排队挂载）：

```js
(function (global) {
  "use strict";

  const pluginSpec = {
    apiVersion: 1,
    id: "my-tool",                 // 唯一短横线小写 ID
    name: "我的 DFM 增强工具",       // 完整中文名称
    shortName: "工具",              // 悬浮条提示简称
    version: "1.0.0",              // 独立语义版本号
    category: "效率工具",            // 市场分类
    author: "Your Name",
    shortcut: "U",                 // 可选单键快捷键（避开 ERP 占用键 2/3/4/5/A/Z/K/Space/=）
    description: "一句话概括插件核心价值，悬停奖杯底座时显示。",
    highlights: [
      "亮点 1：展示在插件详情页",
      "亮点 2：说明核心优势"
    ],
    usage: [
      "1. 点击右侧悬浮条图标或按快捷键 U 开启",
      "2. 在面板中查看实时结果"
    ],
    tags: ["效率", "BOM"],
    // 必须为纯手绘内联 SVG（严禁 Emoji）
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"></circle><path d="M12 8v4l3 2"></path></svg>`,

    // 可选：自定义插件市场与 GitHub Wiki 的 3D 白色长方体展示底座
    pedestal: {
      preset: "gallery-white",     // 预设材质（推荐默认极简白+黑影）：gallery-white | gallery-dark | alabaster | stone | obsidian | titanium | custom
      depth: 48,                   // 长方体从背景墙伸出的深度 (30~76 px)
      thickness: 38,               // 长方体正面厚度 (28~56 px)
      plaqueText: "MY TOOL",       // 正面铭牌短标签
      pattern: "grid"              // 表面微纹理：none | grid | stripes | circuit | bevel
    },

    mount(ctx) {
      let active = false;

      // 通过 ctx.on 注册的事件会在卸载/停用/热升级时自动注销，零内存泄漏
      ctx.on("camera:mode", ({ is2D }) => {
        if (!is2D && active) deactivate();
      });

      // 通过 ctx.ui.onThemeChange 感知浅/深玻璃切换
      ctx.ui.onThemeChange((theme) => {
        console.log("Theme changed:", theme);
      });

      // 任意自定义 DOM 监听、定时器、MutationObserver 均可用 ctx.onDispose 自动回收
      const timer = setInterval(() => {}, 60000);
      ctx.onDispose(() => clearInterval(timer));

      function activate() {
        active = true;
        ctx.ui.setButtonActive(true);
        ctx.ui.toast("工具已开启");
      }

      function deactivate() {
        active = false;
        ctx.ui.setButtonActive(false);
      }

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
```

完整 TypeScript 类型定义见 [dfm-plugin-sdk.d.ts](./dfm-plugin-sdk.d.ts)，可直接复制的最小工程模板见 [plugin-template.js](./plugin-template.js)。

---

## 3. 奖杯展示墙 3D 长方体底座自定义接口（`pedestal`）

在插件市场中，每个插件都会以**奖杯展示架**的形式陈列在背景墙上：下方是从墙面伸出的 3D 立体长方体底座，上方托举插件矢量图标与名称。

开发者可通过两层接口自定义专属底座：

### 3.1 声明式配置（`registry.json` 与 `definePlugin` 均支持，未安装时即可展示！）

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `preset` | `string` | 材质预设：`gallery-white`（默认纯白+黑色阴影）/ `gallery-dark` / `alabaster` / `stone` / `obsidian` / `titanium` / `custom` |
| `topColor` | `string` | 顶部托盘面颜色或 CSS 渐变（覆盖预设） |
| `frontColor` | `string` | 正面立面颜色或 CSS 渐变 |
| `sideColor` | `string` | 左右侧面与底面颜色 |
| `borderColor` | `string` | 3D 棱边高光线颜色 |
| `accentColor` | `string` | 主题强调色（用于顶部灯带与图标光晕） |
| `glowColor` | `string` | 悬停时的底座氛围光晕（建议 `rgba(...)`） |
| `textColor` | `string` | 正面铭牌文字颜色 |
| `depth` | `number` | 长方体从背景墙向外伸出的深度，范围 `30 ~ 76`（默认 `48`） |
| `thickness` | `number` | 长方体正面的厚度高度，范围 `24 ~ 56`（默认 `36`） |
| `plaqueText` | `string` | 正面铭牌短英文/缩写（如 `CAD RULER` / `THT FILTER` / `LCSC BOM`） |
| `pattern` | `string` | 底座表面微纹理：`none` / `grid` / `stripes` / `circuit` / `bevel` |

### 3.2 运行时高级渲染钩子（已安装插件可选：`renderPedestal(faces, ctx)`）

如需在底座上绘制专属 SVG 浮雕、状态指示灯或动态数据，可在 `pedestal.renderPedestal` 或 `mount()` 返回对象中实现：

```js
renderPedestal(faces, ctx) {
  // faces = { slot, stage, box, top, front, left, right, hero }
  // ctx   = { mode: "wall" | "detail", theme: "light" | "dark", installed, hasUpdate, pluginId, version }
  const led = document.createElement("span");
  led.style.cssText = "position:absolute;right:10px;top:50%;transform:translateY(-50%);width:6px;height:6px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;";
  faces.front.appendChild(led);
}
```

---

## 4. `PluginContext (ctx)` 运行时 API 速查

| API | 说明 |
| :--- | :--- |
| `ctx.apiVersion` | 当前 SDK 协议版本（`1`） |
| `ctx.bridge.rpc(topic, payload, timeoutMs)` | 带超时保护调用 ERP 3D 引擎 RPC |
| `ctx.bridge.ensure2DMode()` | 自动切至 2D（优先点 ERP 原生 2D 按钮保持状态同步） |
| `ctx.bridge.isErpDomIn3D()` | 零 RPC 查询当前 ERP 是否处于 3D 模式 |
| `ctx.bridge.getComponents()` | 获取当前板子元件清单（含 `uniqueId`、`designator`、`code`、`assemblyMode`、`isPlugin`） |
| `ctx.bridge.setModelsVisible(ids, visible)` | 批量显隐 3D/2D 器件模型并自动触发重绘 |
| `ctx.ui.toast(msg, ms)` | 顶部居中弹出主题同步提示 |
| `ctx.ui.openSidePanel({ title, badge, contentEl, width, onClose })` | 打开右侧统一互斥面板槽（避免多插件窗口重叠） |
| `ctx.ui.setButtonActive(bool)` / `setButtonBadge(val)` | 更新右侧悬浮条图标激活态与角标数字 |
| `ctx.ui.getTheme()` / `ctx.ui.onThemeChange(fn)` | 获取或监听浅色/深色玻璃主题变化 |
| `ctx.ui.registerShortcut(key, fn, opts)` | 注册快捷键（卸载时自动销毁） |
| `ctx.storage.get(k, fb)` / `set(k, v)` / `remove(k)` | 插件独立命名空间持久化存储 |
| `ctx.on(event, fn)` | 订阅平台事件（`camera:mode` / `camera:side` / `engine:ready` / `engine:mouseMoved` / `theme:changed`），卸载自动取消 |
| `ctx.onDispose(fn)` | 注册任意清理函数，卸载/禁用/热升级时自动执行 |

---

## 5. 上架插件市场步骤

1. 在本地 UI 验证功能无误后，将插件保存至 `src/modules/<plugin-id>/index.js`。
2. 在 `src/marketplace/registry.json` 的 `plugins` 数组中添加该插件元数据（含 `icon`、`pedestal`、`highlights`、`usage`、`entryUrl`）。
3. 运行构建与语法检查：
   ```bash
   python build.py
   ```
4. 一键同步到 GitHub Wiki 插件市场：
   ```bash
   python publish_wiki.py --push
   ```
