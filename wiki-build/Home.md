# 🛒 SMT DFM ERP 官方插件市场

欢迎来到 **SMT DFM ERP 增强插件平台** 的官方功能插件市场！  
本平台采用 **主插件与功能插件彻底解耦** 的架构：

- **按需自选**：安装主插件平台后，在 ERP 3D 页面点击左上角 **「插件市场」** 即可浏览本目录，按需一键安装或卸载任意功能。
- **独立更新**：每个功能插件拥有独立版本号与更新日志，**功能升级不与主插件捆绑**，已安装功能有新版时会自动在页面右下角提醒你单独升级。

---

## 📦 在售功能插件目录（共 1 个）

| 插件名称 | 最新版本 | 分类 | 快捷键 | 功能简介 |
|---|---|---|---|---|
| **[2D 多次测量标尺](Plugin-measure)** | `1.0.1` | 测量工具 | `R` | 在 ERP 2D/Gerber 视图叠加高精度多次测量，支持同时保留多条不同颜色测距线、自动水平/垂直正交吸附、mm/mil 实时切换、画布原生标尺、单条删改与一键复制全部。 |

---

## 🚀 快速开始（首次使用）

1. **安装主插件平台（二选一）**：
   - **油猴脚本（推荐）**：[点击一键安装独立版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js) 或 [轻壳版](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js)（新版 Edge/Chrome 需在扩展详情中开启「允许用户脚本」，详见 [主仓库图文教程](https://github.com/qpyfy/DFM#readme)）。
   - **Chrome / Edge 扩展**：下载主仓库 `dist/` 下的最新扩展 `.zip` 解压加载即可。
2. **自由挑选功能**：打开嘉立创内网 ERP 3D 预览页（`https://nw.jlcerp.com/*`）→ 点击左上角 **「插件市场」** → 找到需要的功能点击 **`+ 安装`**，1 秒内即时生效、无需刷新页面！

---

## 📡 市场数据源（机读接口）

网页端「插件市场」默认自动读取本 Wiki 的 [[Registry]] 页面：
- 主地址：`https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md`
- 备用镜像：`https://raw.githubusercontent.com/qpyfy/DFM/main/src/marketplace/registry.json`

> 最后同步日期：`2026-12-23` · 清单版本：`v1.0.0`
