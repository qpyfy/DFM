# SMT DFM ERP 模块化增强插件平台

面向嘉立创内网 ERP 3D/2D 视图页面（`https://nw.jlcerp.com/engineering/smt/smtWeldDFMClient.html*`）的原页面无感叠加插件平台，直接复用官方页面已加载的 `smt-gl-engine.js` 画布与 `window._MSG_BUS_`，无需 Python 客户端、无需额外抓包或登录态。

## 当前内置模块

### 1. 2D 多次彩色测量标尺 (`measure`, 快捷键 `R`)
- **连续多次测量、每条自动不同颜色**：内置 10 色高对比度 CAD 调色板（橙/青/紫/绿/粉/金/蓝/红/柠/靛），点完终点自动留存并编号 `#1`、`#2`、`#3`…，直接继续点击即可画下一条，互不覆盖。
- **正交自动吸附**：水平/垂直自动吸附（按住 `Shift` 锁 `0°/45°/90°`，按住 `Alt` 临时自由角度）；对角测量自动绘制 `ΔX / ΔY` 直角投影辅助线。
- **缩放平移实时跟随**：相机缩放、平移、顶底层翻转、窗口缩放时，所有已保留的彩色测量线自动重算屏幕坐标精准贴合。
- **独立管理浮卡**：支持单条悬停高亮、单条复制/删除、一键撤销 (`Ctrl+Z`)、复制全部测量结果、隐藏/显示标注、结束取点后仍保留画布标注。
- **单位与标尺联动**：支持 `mm` / `mil` 实时切换（联动更新全部已保存测量和画布边缘原生刻度标尺）。

---

## 目录结构

```text
dfm-plugin-platform/
├── src/
│   ├── manifest.json                   # 模块注册清单与版本信息
│   ├── core/
│   │   ├── platform-core.js            # 平台核心：ERP 引擎桥接、悬浮工具条、插件管理器、热更新框架
│   │   └── platform-ui.css             # .dfmp-* 独立命名空间样式
│   └── modules/
│       └── measure/
│           └── index.js                # 2D 多次彩色测量模块
├── tampermonkey/
│   ├── smt-dfm-platform-standalone.user.js  # 开箱即用单文件油猴脚本（内置核心+模块，同时支持热更新）
│   └── smt-dfm-platform-loader.user.js      # 轻壳热更新油猴脚本（从热更新服务器自动拉取最新模块）
├── chrome-extension/                   # Chrome / Edge 扩展 (Manifest V3)
├── build.py                            # 一键同步扩展 bundle + 生成独立油猴脚本 + 生成图标 + 语法校验
└── server.py                           # 局域网热更新与油猴一键安装分发服务器
```

---

## 安装与使用

### 更新源与自动更新提醒机制
- 默认更新源已配置为 GitHub 仓库：`https://github.com/qpyfy/DFM`（主源 `https://raw.githubusercontent.com/qpyfy/DFM/main/src`，网络波动时自动降级 `cdn.jsdelivr.net` / `fastly.jsdelivr.net` 镜像）。
- 打开 ERP 3D 页面后，插件会在后台轻量化比对远端 `manifest.json` 版本号；**不会偷偷强制覆盖**，而是：
  1. 在悬浮条「插件」按钮亮起橙色呼吸红点（Chrome 扩展图标同步显示 `NEW` 角标）。
  2. 右下角弹出非阻塞的 **「发现插件新版本」** 卡片，展示版本号变化与更新日志，由用户自主点击 **「立即更新」**、**「稍后再说」** 或 **「忽略此版本」**。

### 方式 A：油猴脚本（Tampermonkey / ScriptCat）
- **在线一键安装（推荐）**：直接让同事在浏览器点击以下任一链接（需已装油猴插件）：
  - 开箱独立版：`https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js`
  - 轻壳热更新版：`https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js`
- **本地文件导入**：把 `tampermonkey/smt-dfm-platform-standalone.user.js` 拖进浏览器或油猴面板安装即可。

### 方式 B：Chrome / Edge 浏览器扩展（无需装油猴）
1. 打开 Chrome `chrome://extensions/` 或 Edge `edge://extensions/`。
2. 右上角开启 **开发者模式**。
3. 点击 **加载已解压的扩展程序**，选择 `dfm-plugin-platform/chrome-extension` 目录即可。
4. 打开 ERP 页面后会自动检测 GitHub 更新并弹窗提示，也可随时点击浏览器右上角扩展图标检测或一键更新。

---

## 后续发布新版本（给所有用户推送更新提醒）

1. 修改或新增 `src/modules/<模块id>/index.js`。
2. 在 `src/manifest.json` 中递增 `platformVersion`、对应模块的 `version` 并填写 `changelog`。
3. 运行 `python build.py` 同步 Chrome 扩展 `bundle/` 与独立油猴脚本。
4. `git add . && git commit -m "release v1.x.x" && git push origin main` 推送到 GitHub。
5. 所有已安装用户下次打开 ERP 页面或点「检测更新」时，即会收到新版本提醒卡片并自主选择是否更新。
