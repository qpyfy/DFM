# SMT DFM ERP 增强插件平台

主平台核心与各功能模块完全解耦，支持按需安装与独立升级。

- **[进入插件展示墙与注册表（共 3 款插件） →](Registry)**

---

### 快速开始

1. **安装主插件平台**：[油猴独立版一键安装](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js) ｜ [轻壳热更版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js) ｜ [Chrome / Edge 扩展包与实拍安装教程](https://github.com/qpyfy/DFM#readme)
2. **自由挑选功能**：打开嘉立创内网 ERP 3D 页 → 点击右侧悬浮条打开 **插件市场** → 悬停展台查看简介，点击进入详情一键安装。

### 开发者统一接口（SDK v1）

平台开放标准化插件制作接口 `DFMPlatform.definePlugin(spec)` 与 **3D 展台底座自定义规范（`pedestal`）**：

- [插件开发与底座自定义指南（PLUGIN_DEV_GUIDE.md）](https://github.com/qpyfy/DFM/blob/main/sdk/PLUGIN_DEV_GUIDE.md)
- [TypeScript 接口定义（dfm-plugin-sdk.d.ts）](https://github.com/qpyfy/DFM/blob/main/sdk/dfm-plugin-sdk.d.ts)
- [最小起步模板（plugin-template.js）](https://github.com/qpyfy/DFM/blob/main/sdk/plugin-template.js)

<sub>同步日期：2026-12-24 · Registry v2.0.0 · [[插件展示墙与注册表|Registry]]</sub>
