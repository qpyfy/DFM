# SMT DFM 插件展墙

主平台核心与各功能模块完全解耦。点击下方任意立体展台进入该插件的详情页；在 ERP 网页端打开插件市场即可按需安装与独立升级。

<p align="center">
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-measure" title="2D 多次测量标尺 (v1.1.0) — 在 ERP 2D/Gerber 视图叠加高精度多次测量，支持同时保留多条不同颜色测距线、自动水平/垂直正交吸附、mm/mil 实时切换、画布原生标尺、单条删改与一键复制全部。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/measure.svg" width="274" alt="2D 多次测量标尺" /></a>
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht" title="仅隐藏插件 (v1.0.0) — 一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/hide-tht.svg" width="274" alt="仅隐藏插件" /></a>
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc" title="BOM C编号快查 (v1.0.0) — 自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/bom-lcsc.svg" width="274" alt="BOM C编号快查" /></a>
</p>

---

### 安装与使用

1. **安装主插件平台**：[油猴独立版一键安装](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js) ｜ [轻壳热更版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js) ｜ [Chrome / Edge 扩展包与图文教程](https://github.com/qpyfy/DFM#readme)
2. **自由挑选功能**：打开嘉立创内网 ERP 3D 页 → 点击右侧悬浮条打开 **插件市场** → 悬停展台查看简介，点击进入详情一键安装。

### 开发者统一接口（SDK v1）

平台开放标准化插件制作接口 `DFMPlatform.definePlugin(spec)` 与 **3D 展台底座自定义规范（`pedestal`）**：

- [插件开发与底座自定义指南（PLUGIN_DEV_GUIDE.md）](https://github.com/qpyfy/DFM/blob/main/sdk/PLUGIN_DEV_GUIDE.md)
- [TypeScript 接口定义（dfm-plugin-sdk.d.ts）](https://github.com/qpyfy/DFM/blob/main/sdk/dfm-plugin-sdk.d.ts)
- [最小起步模板（plugin-template.js）](https://github.com/qpyfy/DFM/blob/main/sdk/plugin-template.js)

<sub>同步日期：2026-12-24 · Registry v2.0.0 · [[机读注册表|Registry]]</sub>
