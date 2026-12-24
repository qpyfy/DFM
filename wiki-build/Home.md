# SMT DFM ERP 插件展示墙

极简、模块化的 **SMT DFM ERP 增强插件市场**。主平台核心与各功能插件完全解耦：点击下方任意 **3D 展示底座** 即可进入该插件的独立详情页，在 ERP 网页端插件市场中可按需安装、卸载与单独升级。

---

## 插件展陈（共 3 款 · 点击底座查看详情）

<table>
  <tr>
    <td align="center" width="33%" valign="top" style="border:none;padding:8px;">
      <a href="https://github.com/qpyfy/DFM/wiki/Plugin-measure" title="2D 多次测量标尺 (v1.1.0) — 在 ERP 2D/Gerber 视图叠加高精度多次测量，支持同时保留多条不同颜色测距线、自动水平/垂直正交吸附、mm/mil 实时切换、画布原生标尺、单条删改与一键复制全部。">
        <img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/measure.svg" width="290" alt="2D 多次测量标尺" />
      </a><br/>
      <sub><b><a href="https://github.com/qpyfy/DFM/wiki/Plugin-measure">2D 多次测量标尺</a></b> · <code>v1.1.0</code></sub>
    </td>
    <td align="center" width="33%" valign="top" style="border:none;padding:8px;">
      <a href="https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht" title="仅隐藏插件 (v1.0.0) — 一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。">
        <img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/hide-tht.svg" width="290" alt="仅隐藏插件" />
      </a><br/>
      <sub><b><a href="https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht">仅隐藏插件</a></b> · <code>v1.0.0</code></sub>
    </td>
    <td align="center" width="33%" valign="top" style="border:none;padding:8px;">
      <a href="https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc" title="BOM C编号快查 (v1.0.0) — 自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。">
        <img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/bom-lcsc.svg" width="290" alt="BOM C编号快查" />
      </a><br/>
      <sub><b><a href="https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc">BOM C编号快查</a></b> · <code>v1.0.0</code></sub>
    </td>
  </tr>
</table>

---

## 快速开始

1. **安装主插件平台（二选一）**：
   - **油猴脚本（推荐）**：[一键安装独立版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js) 或 [轻壳版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js)（新版 Edge/Chrome 需在扩展详情中开启「允许用户脚本」，详见 [安装教程](https://github.com/qpyfy/DFM#readme)）。
   - **Chrome / Edge 扩展**：下载主仓库 `dist/` 目录下的最新 `.zip` 解压加载。
2. **按需安装功能**：打开嘉立创内网 ERP 3D 预览页（`https://nw.jlcerp.com/*`）→ 点击右侧悬浮条 **「插件市场」** → 在奖杯展示墙悬停预览、点击底座进入详情并一键安装，无需刷新即可生效。

---

## 开发者接口（统一插件制作规范 · SDK v1）

平台提供标准化的 `DFMPlatform.definePlugin(spec)` 接口与 **3D 底座自定义协议（`pedestal`）**，方便其他开发者按统一规范制作并上架插件：

- [插件开发指南与 3D 底座自定义规范（PLUGIN_DEV_GUIDE.md）](https://github.com/qpyfy/DFM/blob/main/sdk/PLUGIN_DEV_GUIDE.md)
- [TypeScript 完整接口定义（dfm-plugin-sdk.d.ts）](https://github.com/qpyfy/DFM/blob/main/sdk/dfm-plugin-sdk.d.ts)
- [标准起步模板（plugin-template.js）](https://github.com/qpyfy/DFM/blob/main/sdk/plugin-template.js)

---

## 机读市场数据源

ERP 网页端插件市场默认读取本 Wiki 的 [[Registry]] 页面：
- 主地址：`https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md`
- 备用源：`https://raw.githubusercontent.com/qpyfy/DFM/main/src/marketplace/registry.json`

> 同步日期：`2026-12-24` · 清单版本：`v2.0.0` · SDK：`v1.0.0`
